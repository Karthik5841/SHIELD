package com.shield.app

/**
 * V0.1: tiny TEST list only.
 * Later: load a real list from a file (adult, malware, phishing ONLY, never ad or tracker domains).
 */
object Blocklist {
    private val domains = setOf(
        "example.com", // test target: should fail in Chrome while SHIELD is on
    )

    /** Blocks the domain and all its subdomains. */
    fun isBlocked(name: String): Boolean {
        var d = name.trimEnd('.').lowercase()
        while (true) {
            if (d in domains) return true
            val i = d.indexOf('.')
            if (i < 0) return false
            d = d.substring(i + 1)
        }
    }
}
