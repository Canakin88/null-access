"""Original editable sources and independent fictional dataset reference outputs."""
import pathlib,json,subprocess,tempfile,sys
here=pathlib.Path(__file__).resolve().parent
scripts={
'summarize_logs.py':(7,'pySummary','Count total, failed and successful logins.', '''# Read all fictional events and count the outcomes.
import csv

with open("events.csv", newline="") as file:
    events = list(csv.DictReader(file))

failed = sum(row["status"] == "failed" for row in events)
success = sum(row["status"] == "success" for row in events)
print("LOG SUMMARY")
print(f"Total events: {len(events)}")
print(f"Failed events: {failed}")
print(f"Success events: {success}")
'''),
'top_account.py':(7,'pyTop','Group failures by username and identify the leading account.', '''# Counter counts how often each failed username appears.
import csv
from collections import Counter

with open("events.csv", newline="") as file:
    counts = Counter(row["username"] for row in csv.DictReader(file)
                     if row["status"] == "failed")
print("TOP FAILED ACCOUNT")
if counts:
    username, total = counts.most_common(1)[0]
    print(f"{username} — {total} failed events")
    print("Recommendation: investigate account state")
else:
    print("No failed events")
'''),
'timeline.py':(7,'pyTimeline','Sort login records by timestamp.', '''# Sorting fixed-width HH:MM strings orders them chronologically.
import csv

with open("events.csv", newline="") as file:
    events = sorted(csv.DictReader(file), key=lambda row: row["time"])

print("TIMELINE")
print(" → ".join(f'{r["time"]} {r["username"]} {r["status"]}'
                 for r in events))
'''),
'risk_score.py':(9,'pyRisk','Calculate a teaching risk score from failed events and admin roles.', '''# Toy model: 2 points for every failure, plus 3 if an admin failed.
import csv

with open("events.csv", newline="") as file:
    failures = [r for r in csv.DictReader(file) if r["status"] == "failed"]
with open("users.csv", newline="") as file:
    admins = {r["username"] for r in csv.DictReader(file) if r["role"] == "admin"}

privileged = any(r["username"] in admins for r in failures)
failure_score = len(failures) * 2
admin_score = 3 * int(privileged)
score = failure_score + admin_score

print(f"TRAINING RISK SCORE: {score}")
print(f"{len(failures)} failed attempts × 2 = {failure_score}")
print(f"Privileged account flag = {admin_score}")
print(f"Total = {score} (teaching example only)")
'''),
'explain_risk.py':(9,'pyExplain','Explain each component of a simple risk score.', '''# The score uses the same inputs as risk_score.py.
import csv

with open("events.csv", newline="") as file:
    failures = [r for r in csv.DictReader(file) if r["status"] == "failed"]
with open("users.csv", newline="") as file:
    admins = {r["username"] for r in csv.DictReader(file) if r["role"] == "admin"}
failure_points = 2 * len(failures)
privilege_points = 3 * int(any(r["username"] in admins for r in failures))

print("RISK EXPLANATION")
print(f"Failed attempts: +{failure_points}")
print(f"Privileged account: +{privilege_points}")
print(f"Total: {failure_points + privilege_points}")
print("This toy score is not a production detection model.")
'''),
'export_risk.py':(9,'pyExport','Produce a CSV-style risk report using calculated values.', '''# Export a CSV preview to the console instead of writing a real report.
import csv
import sys

with open("events.csv", newline="") as file:
    failures = [r for r in csv.DictReader(file) if r["status"] == "failed"]
with open("users.csv", newline="") as file:
    admins = {r["username"] for r in csv.DictReader(file) if r["role"] == "admin"}
privileged = int(any(r["username"] in admins for r in failures))

print("SIMULATED CSV PREVIEW")
writer = csv.writer(sys.stdout, lineterminator="\\n")
writer.writerow(["metric", "value"])
writer.writerows([
    ["failed_attempts", len(failures)],
    ["privileged_flag", privileged],
    ["risk_score", len(failures) * 2 + privileged * 3],
])
'''),
'correlate_case.py':(10,'capPython','Compare the locked-account records with repeated login failures.', '''# Correlate two fictional datasets on the shared username field.
import csv
from collections import Counter

with open("users.csv", newline="") as file:
    locked = [r["username"] for r in csv.DictReader(file) if r["status"] == "locked"]
with open("events.csv", newline="") as file:
    failures = Counter(r["username"] for r in csv.DictReader(file)
                       if r["status"] == "failed")

print("CASE CORRELATION")
account = locked[0] if locked else None
if account:
    print(f"SQL evidence: {account} account_state=locked")
    print(f"Python evidence: {failures[account]} failed events")
    print("Correlation: " + ("consistent with training incident"
                             if failures[account] >= 2 else "insufficient evidence"))
else:
    print("No locked account in this dataset")
'''),
'executive_summary.py':(10,'pyExecutive','Render a short case summary based on a fictional case record.', '''# A JSON case record contains the verified status and evidence types.
import json

with open("case.json") as file:
    case = json.load(file)
print("EXECUTIVE SUMMARY")
print(f'Case {case["id"]} {case["status"]}')
print("Evidence: " + " + ".join(case["evidence"]))
print("Disposition: " + case["disposition"])
''')
}
fixtures=[
 {'events.csv':'time,username,status\n08:01,analyst,success\n08:02,ghost_admin,failed\n08:03,ghost_admin,failed\n08:04,ghost_admin,failed\n08:05,service_bot,success\n',
  'users.csv':'id,username,role,status\n1,analyst,analyst,active\n2,ghost_admin,admin,locked\n3,service_bot,service,active\n4,analyst2,analyst,active\n',
  'case.json':json.dumps({'id':'CASE-10','status':'closed','evidence':['locked account','repeated failed events'],'disposition':'training case resolved'})},
 {'events.csv':'time,username,status\n07:13,relay_02,failed\n07:11,trainee,success\n07:14,trainee,failed\n07:12,relay_02,failed\n07:15,relay_02,failed\n07:16,relay_02,failed\n',
  'users.csv':'id,username,role,status\n1,relay_02,analyst,locked\n2,trainee,admin,active\n',
  'case.json':json.dumps({'id':'CASE-42','status':'reviewed','evidence':['locked account','login anomaly'],'disposition':'awaiting review'})},
 {'events.csv':'time,username,status\n10:01,reader,success\n10:05,operator,failed\n10:03,operator,failed\n10:04,reader,success\n',
  'users.csv':'id,username,role,status\n1,operator,analyst,locked\n2,reader,service,active\n',
  'case.json':json.dumps({'id':'CASE-88','status':'open','evidence':['audit record'],'disposition':'follow-up required'})}
]
# Execute our shipped reference programs, not hardcoded report values, to produce fixtures.
entries={}
with tempfile.TemporaryDirectory() as directory:
 p=pathlib.Path(directory)
 for name,(quest,flag,desc,code) in scripts.items():
  reports=[]
  for fixture in fixtures:
   for file,data in fixture.items(): (p/file).write_text(data)
   result=subprocess.run([sys.executable,'-I','-c',code],cwd=p,text=True,capture_output=True,check=True,timeout=5)
   reports.append(result.stdout.strip())
  entries[name]={'quest':quest,'flag':flag,'description':desc,'code':code,'expected':reports}
(here/'script-library.json').write_text(json.dumps({'scripts':entries,'fixtures':fixtures},ensure_ascii=False,separators=(',',':')))
print('Prepared',len(entries),'original scripts on',len(fixtures),'datasets')
