# WellPilot AI
### ML-Powered Predictive Choke Optimization Platform

**An intelligent, machine learning-powered decision-support platform for predictive choke optimization in naturally flowing oil wells.**

WellPilot AI combines exploratory data analysis, engineering-driven feature extraction, machine learning, predictive analytics, and an interactive AI-enabled interface to support data-driven oil-well operating decisions.

---

## 🚀 1. Project Overview

Choke optimization is an important aspect of oil-well production management. Selecting appropriate choke settings requires consideration of multiple operating parameters and their influence on well performance.

Traditional workflows can involve manual interpretation of well parameters, engineering calculations, and repeated evaluation of alternative operating conditions.

**WellPilot AI explores how machine learning and intelligent software interfaces can make this analytical process more efficient.**

The platform integrates an XGBoost-based predictive modeling pipeline with a FastAPI backend and React frontend to provide an interactive environment for well monitoring, predictive analysis, and choke-setting evaluation.

### Key Objectives

- Analyze oil-well operating data to identify patterns and relationships.
- Perform data preprocessing and engineering-oriented feature extraction.
- Develop and evaluate machine learning models for predictive analysis.
- Evaluate alternative choke settings using a predictive optimization workflow.
- Provide an interactive dashboard for monitoring and visualization.
- Integrate AI-assisted interfaces for analytical exploration and reporting.

---

## ✨ 2. Key Features

| Feature | Description |
|---|---|
| Exploratory Data Analysis | Dataset exploration, statistical analysis, correlations, and visualizations |
| Feature Engineering | Engineering-oriented feature extraction from well-operating parameters |
| Machine Learning | XGBoost-based predictive modeling |
| Choke Optimization | Evaluation of eight candidate choke settings from 30% to 65% |
| Interactive Dashboard | Consolidated visualization of well-related information |
| AI Copilot | Interactive interface for exploring analytical information |
| Summary Report | Structured presentation of consolidated platform information |
| Live Prediction | Interactive prediction using operating parameters |
| Digital Twin Simulation | Visual exploration of simulated well-operating scenarios |

---

## 📊 3. Exploratory Data Analysis (EDA)

The first stage focuses on understanding the underlying oil-well dataset and identifying meaningful patterns before model development.

Key activities include:

- Dataset structure and statistical exploration.
- Data-quality and missing-value assessment.
- Feature distribution analysis.
- Correlation analysis.
- Outlier investigation.
- Identification of relationships between operating parameters.

### Dataset Exploration

![EDA Dataset Overview](images/EDA_1.png)

### Exploratory Data Visualizations

![EDA Plots](images/EDA_PLOTS.png)

![EDA Plots Additional](images/EDA_PLOTS_2.png)

---

## 🧠 4. Machine Learning and Model Training

Following data exploration, the project proceeds through data preparation, feature engineering, model development, and predictive evaluation.

The machine learning pipeline uses XGBoost as its predictive modeling component.

### Development Workflow

1. Data preprocessing and preparation.
2. Engineering-oriented feature extraction.
3. Model training and evaluation.
4. Predictive performance analysis.
5. Feature importance investigation.
6. Integration of the prediction pipeline with the backend.

### Model Training and Evaluation

![Model Training and Evaluation](images/Training_PLOTS.png)

---

## 🖥️ 5. WellPilot AI Application

The predictive modeling pipeline is integrated into a full-stack application designed to provide an interactive environment for well monitoring, analysis, and decision support.

### 5.1 Interactive Dashboard

The main dashboard provides a consolidated view of the platform, presenting well-related information, operating parameters, and analytical insights.

![WellPilot AI Dashboard](images/Dashboard_1.png)

**Additional Dashboard View**

![WellPilot AI Dashboard Additional View](images/Dashboard_2.png)

### 5.2 AI Copilot

The AI Copilot provides an interactive interface for users to explore platform information and obtain assistance with analytical queries.

![WellPilot AI AI Copilot](images/AI_Copilot.png)

### 5.3 Summary Report

The Summary Report interface presents consolidated information in a structured report-oriented format, making important platform information easier to review.

![WellPilot AI Summary Report](images/Summary%20Report.png)

### 5.4 Live Prediction

The Live Prediction interface allows users to enter or modify operating parameters and explore the corresponding prediction workflow.

The optimization workflow evaluates eight candidate choke settings:

**30%, 35%, 40%, 45%, 50%, 55%, 60%, and 65%.**

![WellPilot AI Live Prediction](images/Live_prediction.png)

### 5.5 Digital Twin Simulation

The Digital Twin Simulation interface provides a visual environment for exploring simulated well-operating scenarios.

![WellPilot AI Digital Twin Simulation](images/Digital_Twin_Simulation.png)

---

## 🏗️ 6. System Architecture

WellPilot AI follows a modular full-stack architecture connecting the frontend, backend, feature engineering pipeline, and predictive model.

```mermaid
flowchart TD
    A[Oil Well Dataset / Operating Inputs] --> B[Data Preprocessing]
    B --> C[Exploratory Data Analysis]
    C --> D[Feature Engineering]
    D --> E[Model Training and Evaluation]
    E --> F[XGBoost Prediction Pipeline]

    G[React Frontend] --> H[FastAPI Backend]
    H --> I[Input Processing]
    I --> F
    F --> J[Candidate Choke Evaluation]
    J --> K[Prediction API Response]
    K --> G

    G --> L[Interactive Dashboard]
    G --> M[AI Copilot]
    G --> N[Summary Report]
    G --> O[Live Prediction]
    G --> P[Digital Twin Simulation]
```

### Architecture Components

| Component | Responsibility |
|---|---|
| React Frontend | Interactive user interface and visualization |
| FastAPI Backend | REST API endpoints and application logic |
| Feature Engineering | Preparation of engineering-related input features |
| XGBoost Model | Predictive modeling |
| Optimization Pipeline | Evaluation of candidate choke settings |
| Dashboard | Presentation of operating information and analytical outputs |

---

## 🛠️ 7. Technology Stack

| Category | Technologies |
|---|---|
| Programming Languages | Python, TypeScript |
| Frontend | React 18, Vite |
| UI Styling | Tailwind CSS |
| Backend | FastAPI |
| Machine Learning | XGBoost, Scikit-learn |
| Data Processing | NumPy, Pandas |
| API Integration | REST APIs |
| Development Tools | Git, GitHub |

---

## 📂 8. Project Structure

```text
WellPilot-AI/
│
├── backend/
│   ├── app/
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── models/
│   └── README.md
│
├── examples/
│   └── synthetic_sample.csv
│
├── images/
│   ├── EDA_1.png
│   ├── EDA_PLOTS.png
│   ├── EDA_PLOTS_2.png
│   ├── Training_PLOTS.png
│   ├── Dashboard_1.png
│   ├── Dashboard_2.png
│   ├── AI_Copilot.png
│   ├── Summary Report.png
│   ├── Live_prediction.png
│   └── Digital_Twin_Simulation.png
│
├── docs/
│   ├── Architecture.md
│   ├── API_Documentation.md
│   ├── ML_Overview.md
│   ├── Setup_Guide.md
│   ├── PUBLIC_RELEASE_AUDIT.md
│   └── GITHUB_RELEASE_CHECKLIST.md
│
├── .env.example
├── .gitignore
├── LICENSE
└── README.md
```

---

## ⚙️ 9. Getting Started

### Prerequisites

- Python 3.10 or a compatible version supported by the backend dependencies.
- Node.js and npm.
- Git.

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/WellPilot-AI.git
cd WellPilot-AI
```

### Step 2: Backend Setup

```bash
cd backend

python -m venv venv
```

Activate the virtual environment:

**Windows:**

```powershell
.\venv\Scripts\Activate.ps1
```

**Linux/macOS:**

```bash
source venv/bin/activate
```

Install the backend dependencies:

```bash
pip install -r requirements.txt
```

Configure the environment variables using the provided `.env.example` file.

Follow `docs/Setup_Guide.md` for the exact backend startup command and configuration.

### Step 3: Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend environment variables using `frontend/.env.example`.

Start the development server:

```bash
npm run dev
```

Refer to the setup guide for complete instructions.

---

## 📁 10. Dataset and Model Availability

The original oil-well dataset, original research notebook, and trained model artifacts are not included in this public repository.

This is intentional to protect private source data and model assets.

A synthetic sample dataset is provided under:

```text
examples/synthetic_sample.csv
```

The synthetic dataset is independently generated for demonstration and development purposes. It does not represent actual field measurements.

Genuine machine learning inference requires compatible trained model artifacts. If these artifacts are unavailable, the backend handles model unavailability rather than presenting synthetic or heuristic outputs as genuine ML predictions.

---

## 🧪 11. Testing and Validation

The development audit reported the following checks:

- Backend test suite: 6 tests passed.
- Python AST syntax validation: no reported syntax errors.
- TypeScript strict validation: successful.
- Frontend production build: successful.

These are reported development checks and do not establish field validation or production readiness of the predictive model.

---

## ⚠️ 12. Limitations and Responsible Use

WellPilot AI is an experimental predictive decision-support platform.

- Prediction quality depends on the quality and compatibility of the trained model and input data.
- Original field data and trained model binaries are not publicly distributed.
- Some temporal features require previous operating readings that are not currently passed through the inference workflow.
- Demonstration telemetry and heuristic indicators should not be confused with validated ML predictions.
- The platform is not connected to physical choke actuators or SCADA control systems.

**WellPilot AI is intended for research, experimentation, and decision-support exploration. It is not a replacement for engineering validation, operational safety procedures, or safety-critical decision-making.**

---

## 🔮 13. Future Scope

Potential directions for further development include:

- Integration of real-time well telemetry.
- Improved temporal feature engineering.
- Validation using representative field datasets.
- Explainable AI for predictive insights.
- Advanced optimization under engineering constraints.
- Model monitoring and performance tracking.
- Controlled integration with industrial data platforms.

---

## 📚 14. Documentation

For more technical information, refer to:

- [System Architecture](docs/Architecture.md)
- [API Documentation](docs/API_Documentation.md)
- [Machine Learning Overview](docs/ML_Overview.md)
- [Setup Guide](docs/Setup_Guide.md)
- [Public Release Audit](docs/PUBLIC_RELEASE_AUDIT.md)

---

## 📄 15. License

This project is licensed under the Apache License 2.0. See the [LICENSE](LICENSE) file for details.

---

<p align="center">
  <b>WellPilot AI</b>
  <br>
  Bringing Machine Learning, Engineering Intelligence, and Interactive Analytics Together.
  <br><br>
  Built with Python, FastAPI, XGBoost, React, and engineering-driven problem solving.
</p>
