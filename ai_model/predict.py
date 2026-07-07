import joblib
import pandas as pd

model = joblib.load("disaster_model.pkl")

sample = pd.DataFrame({
    'temp': [32],
    'humidity': [85],
    'rainfall': [150],
    'wind': [45],
    'pressure': [1002]
})

prediction = model.predict(sample)

print("Risk Level:", prediction[0])