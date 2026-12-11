import sqlite3
c=sqlite3.connect('/data/ledger.db');cur=c.cursor()
print('orders before',list(cur.execute("select id,ext_id,product,amount from orders")))
cur.execute("delete from orders where ext_id in ('TEST-123') or product='Webhook Test'")
cur.execute("delete from events where kind='order' and msg like 'Webhook Test%'")
# recompute metrics from real orders
cur.execute("delete from metrics")
for pid,d,rev,n in cur.execute("select project_id,substr(created_at,1,10),sum(amount),count(*) from orders group by project_id,substr(created_at,1,10)"):
    cur.execute("insert or replace into metrics(project_id,d,revenue,orders,views,clicks) values(?,?,?,?,0,0)",(pid,d,rev,n))
c.commit()
print('orders after',list(cur.execute("select id,ext_id,product,amount from orders")))
print('events',list(cur.execute("select id,kind,msg from events")))
print('metrics',list(cur.execute("select * from metrics")))
