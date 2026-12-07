---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: connection
with:
- transports
tightens: opened-connection-verifies-its-peer
---

Every **connection** the **app** opens trusts only the certificate authorities its system trusts by default and an authority the **app**'s **network** **configuration** ties to the hosts it issues for, never one trusted for every host or one a **user** or a profile installed.

## Why

A phone joins networks its user does not control, and an authority the app trusts for every host, or opts into where the user or a profile installed it, lets whoever holds it read and change the app's traffic there, while one tied to its own hosts reaches only their traffic.

## Examples

```xml title="Avoid"
<!-- app/src/main/res/xml/network_security_config.xml -->
<network-security-config>
    <base-config>
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" /> <!-- trusts whatever authority a profile installed -->
        </trust-anchors>
    </base-config>
</network-security-config>
```

```xml title="Prefer"
<!-- app/src/main/res/xml/network_security_config.xml -->
<network-security-config>
    <base-config>
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
</network-security-config>
```
