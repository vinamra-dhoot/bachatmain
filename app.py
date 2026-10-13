
from flask import Flask, render_template
import pandas as pd
from pathlib import Path

app = Flask(__name__)

DATA_PATH = Path(__file__).parent / "data" / "JaipurResponses.csv"

def pct(n, d):
    return round(100 * n / d) if d else 0

def get_stats():
    df = pd.read_csv(DATA_PATH)
    n = len(df)

    savings = df["Monthly savings amount/percentage."].fillna("Unknown").astype(str)
    savings_order = ["0-1%", "5%", "10%", "15%"]
    savings_counts = {k: int((savings == k).sum()) for k in savings_order}
    savings_rows = [
        {"label": k, "count": savings_counts[k], "pct": pct(savings_counts[k], n)}
        for k in savings_order
    ]

    low_savings = int(savings.isin(["0-1%", "5%"]).sum())
    cash = int((df["Where do you keep savings?"] == "Cash").sum())
    bank = int((df["Where do you keep savings?"] == "Bank").sum())
    upi = int((df["Do you accept UPI payments?"] == "Yes").sum())
    regular_savers = int((df["Do you save money regularly?"] == "Yes").sum())
    svanidhi_unaware = int((df["SVANidhi Aware?"] == "No").sum())
    applied = int((df["Have you applied for PM SVANidhi?"] == "Yes").sum())

    return {
        "n": n,
        "upi_n": upi,
        "upi_pct": pct(upi, n),
        "regular_savers_n": regular_savers,
        "regular_savers_pct": pct(regular_savers, n),
        "low_savings_n": low_savings,
        "low_savings_pct": pct(low_savings, n),
        "cash_n": cash,
        "cash_pct": pct(cash, n),
        "bank_n": bank,
        "bank_pct": pct(bank, n),
        "svanidhi_unaware_n": svanidhi_unaware,
        "svanidhi_unaware_pct": pct(svanidhi_unaware, n),
        "applied_n": applied,
        "applied_pct": pct(applied, n),
        "savings_rows": savings_rows,
    }

@app.route("/")
def home():
    return render_template("index.html", stats=get_stats())

if __name__ == "__main__":
    app.run(debug=False)
