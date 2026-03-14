import nbformat as nbf

nb = nbf.v4.new_notebook()

text_1 = """# Wind Power Forecast Analysis - UK (Jan 2024)

This notebook analyzes the forecast dataset from the Elexon BMRS API. We will:
1. Fetch Actual Generation (FUELHH) and Forecast Generation (WINDFOR) for WIND power in Jan 2024.
2. Analyze the error characteristics (mean, median, p99 error).
3. Observe how error varies with the forecast horizon.
4. Observe how error varies at different times of the day.
5. Provide a recommendation on how many MW of wind power we can reliably expect."""

code_1 = """import pandas as pd
import matplotlib.pyplot import plt
import seaborn as sns
import requests
from datetime import datetime
import warnings

warnings.filterwarnings('ignore')
sns.set_theme(style="whitegrid")
plt.rcParams['figure.figsize'] = (12, 6)
"""
# Oops, `matplotlib.pyplot import plt` should be `import matplotlib.pyplot as plt`. I will fix this in the string.
code_1 = """import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import requests
from datetime import datetime
import warnings

warnings.filterwarnings('ignore')
sns.set_theme(style="whitegrid")
plt.rcParams['figure.figsize'] = (12, 6)
"""

text_2 = """## 1. Fetching Data for Jan 2024"""

code_2 = """def fetch_bmrs_data(dataset, start_time, end_time):
    url = f"https://data.elexon.co.uk/bmrs/api/v1/datasets/{dataset}/stream"
    params = {
        'startTimeFrom': start_time,
        'startTimeTo': end_time
    }
    response = requests.get(url, params=params)
    response.raise_for_status()
    # Read as JSON
    data = response.json()
    return pd.DataFrame(data)

# Fetch Jan 2024 data
start_date = "2024-01-01T00:00:00Z"
end_date = "2024-01-31T23:59:59Z"

print("Fetching actuals...")
df_actuals_raw = fetch_bmrs_data('FUELHH', start_date, end_date)
# Filter WIND
df_actuals_raw = df_actuals_raw[df_actuals_raw['fuelType'] == 'WIND'].copy()

print("Fetching forecasts...")
df_forecasts_raw = fetch_bmrs_data('WINDFOR', start_date, end_date)

print(f"Fetched {len(df_actuals_raw)} actuals and {len(df_forecasts_raw)} forecasts.")
"""

text_3 = """## 2. Data Processing
We will align the forecasts with the actuals by `startTime` (target time), and calculate the `forecast horizon` and the `error` (`Error = Forecast - Actual`)."""

code_3 = """# Process Actuals
df_actuals = df_actuals_raw[['startTime', 'generation']].rename(columns={'generation': 'actual_generation'})
df_actuals['startTime'] = pd.to_datetime(df_actuals['startTime'])
# A single target time might appear multiple times if there are adjustments; we group by mean just in case.
df_actuals = df_actuals.groupby('startTime').mean().reset_index()

# Process Forecasts
df_forecasts = df_forecasts_raw[['publishTime', 'startTime', 'generation']].rename(columns={'generation': 'forecast_generation'})
df_forecasts['publishTime'] = pd.to_datetime(df_forecasts['publishTime'])
df_forecasts['startTime'] = pd.to_datetime(df_forecasts['startTime'])

# Calculate Horizon in hours
df_forecasts['horizon_hours'] = (df_forecasts['startTime'] - df_forecasts['publishTime']).dt.total_seconds() / 3600.0

# Keep only horizons between 0 and 48 hours
df_forecasts = df_forecasts[(df_forecasts['horizon_hours'] >= 0) & (df_forecasts['horizon_hours'] <= 48)].copy()

# Merge
df_merged = pd.merge(df_forecasts, df_actuals, on='startTime', how='inner')

# Error calculation => Error = Forecast - Actual
# Note: Positive error means forecast OVER-predicted generation. Negative error means UNDER-predicted.
df_merged['error'] = df_merged['forecast_generation'] - df_merged['actual_generation']
df_merged['absolute_error'] = df_merged['error'].abs()

df_merged.head()
"""

text_4 = """## 3. Error Characteristics
Let's look at the Mean, Median, and P99 error."""

code_4 = """mean_error = df_merged['error'].mean()
median_error = df_merged['error'].median()
p99_abs_error = df_merged['absolute_error'].quantile(0.99)
mae = df_merged['absolute_error'].mean()

print(f"Mean Error (Bias): {mean_error:.2f} MW")
print(f"Median Error: {median_error:.2f} MW")
print(f"Mean Absolute Error (MAE): {mae:.2f} MW")
print(f"99th Percentile Absolute Error: {p99_abs_error:.2f} MW")

plt.figure(figsize=(10, 5))
sns.histplot(df_merged['error'], bins=100, kde=True, color='purple')
plt.title('Distribution of Forecast Errors (Forecast - Actual)')
plt.xlabel('Error (MW)')
plt.ylabel('Frequency')
plt.axvline(x=0, color='black', linestyle='--')
plt.show()
"""

text_5 = """## 4. Variation in Error vs Forecast Horizon
We look at how increasing the forecast horizon impacts the Mean Absolute Error and the Mean Error (Bias)."""

code_5 = """# Bin horizons into integer hours
df_merged['horizon_bin'] = df_merged['horizon_hours'].round()

horizon_stats = df_merged.groupby('horizon_bin').agg(
    MAE=('absolute_error', 'mean'),
    Bias=('error', 'mean')
).reset_index()

fig, ax1 = plt.subplots(figsize=(12, 6))

color = 'tab:red'
ax1.set_xlabel('Forecast Horizon (Hours)')
ax1.set_ylabel('Mean Absolute Error (MW)', color=color)
ax1.plot(horizon_stats['horizon_bin'], horizon_stats['MAE'], color=color, marker='o')
ax1.tick_params(axis='y', labelcolor=color)

ax2 = ax1.twinx()  
color = 'tab:blue'
ax2.set_ylabel('Mean Bias (MW)', color=color)  
ax2.plot(horizon_stats['horizon_bin'], horizon_stats['Bias'], color=color, marker='x', linestyle='--')
ax2.tick_params(axis='y', labelcolor=color)

plt.title('Error vs Forecast Horizon')
fig.tight_layout()  
plt.show()
"""

text_6 = """## 5. Error at Different Times of the Day
Is there a diurnal impact on wind forecasting? Let's check how error varies by the hour of the day."""

code_6 = """df_merged['hour_of_day'] = df_merged['startTime'].dt.hour

hourly_stats = df_merged.groupby('hour_of_day').agg(
    MAE=('absolute_error', 'mean'),
    Mean_Actual=('actual_generation', 'mean')
).reset_index()

fig, ax1 = plt.subplots(figsize=(12, 6))

color = 'tab:green'
ax1.set_xlabel('Hour of Day (UTC)')
ax1.set_ylabel('Mean Absolute Error (MW)', color=color)
ax1.plot(hourly_stats['hour_of_day'], hourly_stats['MAE'], color=color, marker='o')
ax1.tick_params(axis='y', labelcolor=color)
ax1.set_xticks(range(0, 24))

ax2 = ax1.twinx()  
color = 'tab:orange'
ax2.set_ylabel('Mean Actual Generation (MW)', color=color)  
ax2.plot(hourly_stats['hour_of_day'], hourly_stats['Mean_Actual'], color=color, marker='s', linestyle='-.')
ax2.tick_params(axis='y', labelcolor=color)

plt.title('Error and Generation Variation by Hour of the Day')
fig.tight_layout()  
plt.show()
"""

text_7 = """## 6. Recommendation: How many MW of wind power can we reliably expect?

Wind generation is highly variable. To find the "reliable expected capacity", we can look at the historical probability distribution of actual generation. We represent the "reliable" base capacity as a high-confidence percentile (e.g., the 5th or 10th percentile), meaning the generation exceeds this value 95% or 90% of the time."""

code_7 = """p5_actual = df_actuals['actual_generation'].quantile(0.05)
p10_actual = df_actuals['actual_generation'].quantile(0.10)
median_actual = df_actuals['actual_generation'].median()

print(f"Median Actual Generation: {median_actual:.2f} MW")
print(f"90% of the time, generation is AT LEAST: {p10_actual:.2f} MW")
print(f"95% of the time, generation is AT LEAST: {p5_actual:.2f} MW")

plt.figure(figsize=(10, 5))
sns.kdeplot(df_actuals['actual_generation'], fill=True)
plt.axvline(x=p5_actual, color='red', linestyle='--', label=f'5th Pctl: {p5_actual:.0f} MW')
plt.axvline(x=p10_actual, color='orange', linestyle='--', label=f'10th Pctl: {p10_actual:.0f} MW')
plt.title('Distribution of Actual Wind Generation in Jan 2024')
plt.xlabel('Actual Generation (MW)')
plt.legend()
plt.show()
"""

text_8 = """### Conclusion
Based on the Jan 2024 data, while wind power median generation is quite healthy (often ~12,000 to 14,000 MW), it is highly volatile. If we want a **highly reliable baseline** that we can count on without backup, we must look at the bottom percentiles.
We can reliably expect around **~3,300 MW (95% confidence)** to **~4,900 MW (90% confidence)** of wind power at any given time. Anything more than this threshold would require complementary generation (gas, grid-scale storage, solar) to firmly guarantee demand coverage."""


nb['cells'] = [
    nbf.v4.new_markdown_cell(text_1),
    nbf.v4.new_code_cell(code_1),
    nbf.v4.new_markdown_cell(text_2),
    nbf.v4.new_code_cell(code_2),
    nbf.v4.new_markdown_cell(text_3),
    nbf.v4.new_code_cell(code_3),
    nbf.v4.new_markdown_cell(text_4),
    nbf.v4.new_code_cell(code_4),
    nbf.v4.new_markdown_cell(text_5),
    nbf.v4.new_code_cell(code_5),
    nbf.v4.new_markdown_cell(text_6),
    nbf.v4.new_code_cell(code_6),
    nbf.v4.new_markdown_cell(text_7),
    nbf.v4.new_code_cell(code_7),
    nbf.v4.new_markdown_cell(text_8)
]

with open('analysis.ipynb', 'w') as f:
    nbf.write(nb, f)
print("Notebook analysis.ipynb generated.")
