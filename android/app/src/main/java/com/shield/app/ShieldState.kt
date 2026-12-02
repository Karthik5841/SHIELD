package com.shield.app

import kotlinx.coroutines.flow.MutableStateFlow

/** Simple shared state the UI watches. */
object ShieldState {
    val running = MutableStateFlow(false)
    val blocked = MutableStateFlow(0)
}
