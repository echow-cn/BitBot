import sqlite3
msg="自测订单 Payhip 6B7reXKOzr：UxyYv 用 100% 券落单成功，金额 0.00 USD 免费下载，交付包 prompt-lib_v1.1.zip 可下、下载页已发信；Payhip 未对 0 元订单推送 webhook（paid 仅实际扣款触发）"
c=sqlite3.connect('/data/ledger.db')
c.execute("update events set msg=? where id=5",(msg,))
c.commit()
for r in c.execute("select id,msg from events where id=5"): print(r)
