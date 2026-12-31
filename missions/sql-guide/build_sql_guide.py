from pathlib import Path
import json
p=Path(__file__).resolve().parent
root=p.parents[1]
s=(root/'NULL_ACCESS_Build_0_7J.html').read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:110],s.count(a))
 s=s.replace(a,b)
rep('Build 0.7J Development — Evidence Guidance','Build 0.7K Development — SQL Guidance')
rep('terminal v0.7J DEV','terminal v0.7K DEV')
rep("17:{lesson:'sql04',goal:'Return the region of the single largest flagged payment.'","17:{lesson:'sql04',goal:'Part 2: Using the payments table, return the region name of the SINGLE largest payment with flagged = yes. Do not calculate a total per region.'")
rep("method:'Filter to flagged payments first, sort their amount from highest to lowest, then return only the top region.'","method:'Open View dataset. Think in individual payment rows: first filter out every no flag, then sort amount descending, take the first row, and display only region. For example, two payments of 60 in one region do not outrank one payment of 100 in another region.'")
a=s.index(" hints:",s.index("17:{lesson:'sql04'"))
b=s.index("\n solution:",a)
hints=[
 "Start in Terminal: cat /home/rookie/case17.txt. Open Code Studio → SQL. Click View dataset. The payments table has region (text), amount (number) and flagged (text).",
 "Inspect the rows with SELECT * FROM payments; this is useful practice, but it will not yet validate Part 2.",
 "Keep only flagged transactions with WHERE flagged = 'yes'. A payment marked no must not count, regardless of its amount.",
 "Compare individual payments, not totals. GROUP BY or SUM(amount) answers a different question.",
 "ORDER BY amount DESC sorts the largest amount first. LIMIT 1 keeps only that first row.",
 "Return just the region column. A row containing both region and amount, multiple rows, or the amount alone is not the requested result.",
 "Combine SELECT region, FROM payments, the WHERE filter, ORDER BY amount DESC and LIMIT 1 in that order. Click Run & validate mission. All datasets must pass, then return to Terminal and submit the visible region."
]
s=s[:a]+" hints:"+json.dumps(hints,ensure_ascii=False)+","+s[b:]
rep("mistakes:'A large unflagged payment may exceed every flagged payment. Filter before ranking; return its region, not its amount.'","mistakes:'Filter WHERE flagged = \\'yes\\' before ranking amount DESC. Do not group or sum by region. Return only one region using LIMIT 1; never hard-code the visible region.'")
rep("{rows:[['west',9000,'no'],['east',1200,'yes'],['south',575,'yes']]},...(mode==='expert'?[{rows:c7ExpertSQLRows}]:[])","{rows:mission===17?[['west',9000,'no'],['east',700,'yes'],['south',600,'yes'],['south',475,'yes']]:[['west',9000,'no'],['east',1200,'yes'],['south',575,'yes']]},...(mode==='expert'?[{rows:c7ExpertSQLRows}]:[])")
rep('coreSql?rcWorkerSource:missionPy?coachPythonWorkerSource:workerSource','coreSql?coachSqlWorkerSource:missionPy?coachPythonWorkerSource:workerSource')
rep("let coachKey='',coachViewKey='',coachHintIndex=0;","const coachSqlWorkerSource="+json.dumps((p/'mission-sql-worker.js').read_text())+";\nlet coachKey='',coachViewKey='',coachHintIndex=0;")
rep("report.reason?'Runtime / query error: '+report.reason+' Review the required output format and use a hint.':","report.reason?'Runtime / query error: '+report.reason+' Review the required output format and use a hint.':\n active().lang==='sql'&&report.checks.some(x=>x.error)?(report.checks[0].pass?'Your visible result is correct, but an additional dataset returned an invalid result. ':'At least one SQL dataset could not return the required result. ')+c.format+' Check each dataset error above. Use one SELECT or WITH query on payments. '+c.mistakes:")
rep("x.pass?'PASS':x.error?'ERROR':got.length<=i?'NOT COMPLETED':'FAIL'","x.pass?'PASS':x.error?'ERROR: '+x.error:got.length<=i?'NOT COMPLETED':'FAIL'")
(root/'NULL_ACCESS_Build_0_7K.html').write_text(s)
print('0.7K ready')
