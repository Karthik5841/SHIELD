package com.shield.app

/** Minimal DNS and IPv4/UDP helpers. No external libraries. */
object DnsPacket {

    data class Query(val name: String, val questionEnd: Int)

    /** Parses the single question of a DNS query located in buf[start, end). Returns null if not a plain query. */
    fun parseQuery(buf: ByteArray, start: Int, end: Int): Query? {
        if (end - start < 17) return null
        if ((buf[start + 2].toInt() and 0x80) != 0) return null // it is a response
        val qd = ((buf[start + 4].toInt() and 0xff) shl 8) or (buf[start + 5].toInt() and 0xff)
        if (qd != 1) return null
        var pos = start + 12
        val sb = StringBuilder()
        while (true) {
            if (pos >= end) return null
            val len = buf[pos].toInt() and 0xff
            if (len == 0) { pos++; break }
            if ((len and 0xC0) != 0 || pos + 1 + len > end) return null
            if (sb.isNotEmpty()) sb.append('.')
            sb.append(String(buf, pos + 1, len, Charsets.US_ASCII))
            pos += 1 + len
        }
        if (pos + 4 > end) return null
        return Query(sb.toString().lowercase(), pos + 4)
    }

    /** DNS reply saying "domain does not exist" (NXDOMAIN) for the given query. */
    fun buildBlockedResponse(buf: ByteArray, start: Int, q: Query): ByteArray {
        val n = q.questionEnd - start
        val out = ByteArray(n)
        System.arraycopy(buf, start, out, 0, n)
        out[2] = 0x81.toByte() // QR=1, RD=1
        out[3] = 0x83.toByte() // RA=1, RCODE=3 (NXDOMAIN)
        for (i in 6..11) out[i] = 0 // answer, authority, additional counts = 0
        return out
    }

    /** Wraps a UDP payload into a full IPv4 packet. */
    fun wrapUdp(srcIp: ByteArray, dstIp: ByteArray, srcPort: Int, dstPort: Int, payload: ByteArray): ByteArray {
        val total = 20 + 8 + payload.size
        val p = ByteArray(total)
        p[0] = 0x45
        put16(p, 2, total)
        p[8] = 64
        p[9] = 17
        System.arraycopy(srcIp, 0, p, 12, 4)
        System.arraycopy(dstIp, 0, p, 16, 4)
        put16(p, 10, checksum(p, 0, 20))
        put16(p, 20, srcPort)
        put16(p, 22, dstPort)
        put16(p, 24, 8 + payload.size)
        // UDP checksum 0 is allowed for IPv4
        System.arraycopy(payload, 0, p, 28, payload.size)
        return p
    }

    fun u16(b: ByteArray, off: Int): Int = ((b[off].toInt() and 0xff) shl 8) or (b[off + 1].toInt() and 0xff)

    private fun put16(b: ByteArray, off: Int, v: Int) {
        b[off] = (v shr 8).toByte()
        b[off + 1] = v.toByte()
    }

    private fun checksum(b: ByteArray, off: Int, len: Int): Int {
        var sum = 0
        var i = off
        while (i < off + len) {
            sum += u16(b, i)
            i += 2
        }
        while ((sum shr 16) != 0) sum = (sum and 0xffff) + (sum shr 16)
        return sum.inv() and 0xffff
    }
}
