import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import joblib

data = pd.DataFrame({
    'temp': [30, 25, 35, 28, 40, 22],
    'humidity': [80, 60, 90, 70, 95, 55],
    'rainfall': [120, 20, 200, 50, 250, 10],
    'wind': [40, 10, 50, 20, 60, 5],
    'pressure': [1005, 1012, 1000, 1008, 995, 1015],
    'risk': [2, 0, 2, 1, 2, 0]
})

X = data[['temp', 'humidity', 'rainfall', 'wind', 'pressure']]
y = data['risk']

model = RandomForestClassifier()
model.fit(X, y)

joblib.dump(model, 'disaster_model.pkl')

print("Model trained successfully!")