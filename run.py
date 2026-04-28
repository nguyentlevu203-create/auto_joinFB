import json
import pandas as pd

with open("output.json") as f:
    data = json.load(f)

df = pd.DataFrame(data, columns=["group_link"])

df.to_excel("groups.xlsx", index=False)

print("✅ Export Excel xong")