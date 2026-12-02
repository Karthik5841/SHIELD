package com.shield.app

import android.content.Intent
import android.net.VpnService
import android.os.ParcelFileDescriptor
import android.util.Log
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.IOException
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.util.concurrent.Executors

/**
 * DNS-only VPN. Only traffic to the fake DNS address 10.0.0.1 enters the tunnel,
 * so normal browsing traffic does not pass through SHIELD.
 * Blocked names get NXDOMAIN, all others are forwarded to UPSTREAM_DNS.
 */
class ShieldVpnService : VpnService() {

    private var tun: ParcelFileDescriptor? = null
    private var worker: Thread? = null
    private val pool = Executors.newCachedThreadPool()
    @Volatile private var running = false

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            stopShield()
            return START_NOT_STICKY
        }
        startShield()
        return START_STICKY
    }

    private fun startShield() {
        if (running) return
        val fd = Builder()
            .setSession("SHIELD")
            .addAddress("10.0.0.2", 32)
            .addDnsServer(FAKE_DNS)
            .addRoute(FAKE_DNS, 32)
            .setBlocking(true)
            .establish()
        if (fd == null) {
            Log.e(TAG, "VPN permission missing or revoked")
            stopSelf()
            return
        }
        tun = fd
        running = true
        ShieldState.running.value = true
        worker = Thread({ loop(fd) }, "shield-dns").also { it.start() }
    }

    private fun stopShield() {
        running = false
        ShieldState.running.value = false
        worker?.interrupt()
        try { tun?.close() } catch (_: IOException) {}
        tun = null
        stopSelf()
    }

    override fun onRevoke() { stopShield() }
    override fun onDestroy() { stopShield(); pool.shutdown(); super.onDestroy() }

    private fun loop(fd: ParcelFileDescriptor) {
        val input = FileInputStream(fd.fileDescriptor)
        val output = FileOutputStream(fd.fileDescriptor)
        val buf = ByteArray(32767)
        while (running) {
            val n = try { input.read(buf) } catch (e: IOException) { break }
            if (n < 0) break
            if (n == 0) continue
            handle(buf.copyOf(n), output)
        }
    }

    private fun handle(pkt: ByteArray, out: FileOutputStream) {
        if (pkt.size < 28 || (pkt[0].toInt() shr 4) != 4) return // IPv4 only
        val ihl = (pkt[0].toInt() and 0x0f) * 4
        if (pkt[9].toInt() != 17 || pkt.size < ihl + 8) return // UDP only
        val srcPort = DnsPacket.u16(pkt, ihl)
        val dstPort = DnsPacket.u16(pkt, ihl + 2)
        if (dstPort != 53) return
        val dnsStart = ihl + 8
        val q = DnsPacket.parseQuery(pkt, dnsStart, pkt.size) ?: return
        val srcIp = pkt.copyOfRange(12, 16)
        val dstIp = pkt.copyOfRange(16, 20)

        if (Blocklist.isBlocked(q.name)) {
            ShieldState.blocked.value = ShieldState.blocked.value + 1
            val resp = DnsPacket.buildBlockedResponse(pkt, dnsStart, q)
            write(out, DnsPacket.wrapUdp(dstIp, srcIp, 53, srcPort, resp))
        } else {
            pool.execute { forward(pkt, dnsStart, srcIp, dstIp, srcPort, out) }
        }
    }

    private fun forward(
        pkt: ByteArray, dnsStart: Int, srcIp: ByteArray, dstIp: ByteArray, srcPort: Int, out: FileOutputStream,
    ) {
        try {
            DatagramSocket().use { s ->
                protect(s) // keep this socket outside the tunnel
                s.soTimeout = 4000
                val payload = pkt.copyOfRange(dnsStart, pkt.size)
                s.send(DatagramPacket(payload, payload.size, InetAddress.getByName(UPSTREAM_DNS), 53))
                val rb = ByteArray(4096)
                val rp = DatagramPacket(rb, rb.size)
                s.receive(rp)
                write(out, DnsPacket.wrapUdp(dstIp, srcIp, 53, srcPort, rb.copyOf(rp.length)))
            }
        } catch (e: Exception) {
            Log.w(TAG, "forward failed: ${e.message}")
        }
    }

    private fun write(out: FileOutputStream, bytes: ByteArray) {
        synchronized(out) {
            try { out.write(bytes) } catch (e: IOException) { Log.w(TAG, "write failed") }
        }
    }

    companion object {
        const val ACTION_STOP = "com.shield.app.STOP"
        private const val TAG = "SHIELD"
        private const val FAKE_DNS = "10.0.0.1"
        private const val UPSTREAM_DNS = "1.1.1.1"
    }
}
