package com.shield.app

import android.content.Intent
import android.net.VpnService
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

class MainActivity : ComponentActivity() {

    private val vpnPermission =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            if (result.resultCode == RESULT_OK) startShield()
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { ShieldScreen(onToggle = ::onToggle) }
    }

    private fun onToggle(turnOn: Boolean) {
        if (!turnOn) { stopShield(); return }
        val consent = VpnService.prepare(this) // null means already approved
        if (consent != null) vpnPermission.launch(consent) else startShield()
    }

    private fun startShield() { startService(Intent(this, ShieldVpnService::class.java)) }

    private fun stopShield() {
        startService(Intent(this, ShieldVpnService::class.java).setAction(ShieldVpnService.ACTION_STOP))
    }
}

private val Navy = Color(0xFF0B1220)
private val Green = Color(0xFF22C55E)
private val Grey = Color(0xFF64748B)
private val Amber = Color(0xFFF59E0B)

@Composable
fun ShieldScreen(onToggle: (Boolean) -> Unit) {
    val on by ShieldState.running.collectAsState()
    val blocked by ShieldState.blocked.collectAsState()
    var showDisclosure by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier.fillMaxSize().background(Navy).statusBarsPadding().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text("SHIELD", color = Color.White, fontSize = 32.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(8.dp))
        Text(
            if (on) "Protection is on" else "Protection is off",
            color = if (on) Green else Grey, fontSize = 20.sp, fontWeight = FontWeight.SemiBold,
        )
        Spacer(Modifier.height(32.dp))

        Button(
            onClick = { if (on) onToggle(false) else showDisclosure = true },
            modifier = Modifier.fillMaxWidth().height(56.dp),
            shape = RoundedCornerShape(16.dp),
            colors = ButtonDefaults.buttonColors(containerColor = if (on) Grey else Green),
        ) {
            Text(if (on) "Turn off" else "Turn on", fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
        }

        Spacer(Modifier.height(24.dp))
        Text("Dangerous lookups blocked this session: $blocked", color = Color.White, fontSize = 15.sp)
        Spacer(Modifier.height(24.dp))
        Text(
            "Early test build. Blocks website lookups from a small test list only. Not full phone protection.",
            color = Amber, fontSize = 13.sp, textAlign = TextAlign.Center,
        )
    }

    if (showDisclosure) {
        AlertDialog(
            onDismissRequest = { showDisclosure = false },
            title = { Text("Before you turn on SHIELD") },
            text = {
                Text(
                    "SHIELD uses Android's VPN feature to check website names (DNS lookups) on this phone " +
                        "and block known dangerous sites. Only website-name lookups pass through SHIELD, " +
                        "not your other traffic. SHIELD does not sell or store your browsing history. " +
                        "Lookups for allowed sites are sent to Cloudflare DNS (1.1.1.1) to get the answer."
                )
            },
            confirmButton = {
                TextButton(onClick = { showDisclosure = false; onToggle(true) }) { Text("I agree") }
            },
            dismissButton = { TextButton(onClick = { showDisclosure = false }) { Text("Cancel") } },
        )
    }
}
