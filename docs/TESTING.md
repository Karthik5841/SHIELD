# Phase 2 test: does real blocking work?
Before testing, on the phone:
- Chrome: Settings > Privacy and security > "Use secure DNS" = OFF (otherwise Chrome bypasses SHIELD)
- Android Settings > Network > Private DNS = Off or Automatic (not a custom hostname)

Test:
1. Open Chrome, visit `http://example.com`: loads normally.
2. Open SHIELD, tap Turn on, tap "I agree", accept Android's VPN prompt.
3. Visit `http://example.com` again (close and reopen the tab): should fail with "site can't be reached". The counter in SHIELD goes up.
4. Visit another site (e.g. wikipedia.org): should still load.
5. Turn SHIELD off: example.com loads again.

Report each result, plus `adb logcat -s SHIELD` output or screenshots if something fails.
