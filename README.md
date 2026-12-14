
# NetPulse KPI Monitoring

**Handover Reference: NOC-9584**

## 1. Project Overview
NetPulse is a real-time telecom KPI monitoring system that processes incoming cell-level network readings using a multi-worker streaming pipeline.

## 2. How to Run

### Prerequisites
- Python 3.x
- Required Python packages

### Installation
```bash
pip install -r requirements.txt
```

### Run the Pipeline
```bash
python <main_script>.py
```

### Run the Dashboard
```bash
cd frontend
npm install
npm run dev
```

## 3. Data Dictionary Issues

The original data dictionary contained an incorrect description of `avail_sec`.

- Incorrect: Availability percentage.
- Correct: Number of seconds the cell was available during the interval.
- A value of 0 indicates that the cell was down.

## 4. Scope and Limitations

Document:
- Features implemented.
- Data or functionality removed from the original scope.
- Features that could not be implemented and why.

## 5. Performance Benchmark

| Workers | Rows Processed | Processing Time | Rows/Second |
|---|---:|---:|---:|
| 1 | TBD | TBD | TBD |
| 4 | TBD | TBD | TBD |

Rows per second = Total processed rows / Processing time in seconds.

## 6. Technologies Used
- Python
- Pandas
- Multi-worker processing
- React.js
- Vite
