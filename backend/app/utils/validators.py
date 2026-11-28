from typing import List, Tuple
from app.models.sensor import SensorReading


def validate_sensor_ranges(reading: SensorReading) -> Tuple[bool, List[str]]:
    """
    Validates physical oilfield operational ranges for oil well sensor telemetry.
    """
    warnings = []
    
    # Pressure hierarchy validation: BHP > WHP > FLP
    if reading.BHP_psi <= reading.WHP_psi:
        warnings.append(f"Abnormal Pressure Hierarchy: BHP ({reading.BHP_psi} psi) <= WHP ({reading.WHP_psi} psi)")
        
    if reading.WHP_psi < reading.FLP_psi:
        warnings.append(f"Reverse Flow Risk: WHP ({reading.WHP_psi} psi) < FLP ({reading.FLP_psi} psi)")
        
    if reading.Choke_pct == 0.0 and reading.OilRate_bbl_hr > 5.0:
        warnings.append(f"Choke Closed anomaly: Choke is 0% but Oil Rate is {reading.OilRate_bbl_hr} bbl/hr")

    is_valid = len(warnings) == 0
    return is_valid, warnings
