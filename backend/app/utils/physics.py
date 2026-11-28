import math


def check_choke_flow_regime(whp_psi: float, flp_psi: float, k_ratio: float = 1.3) -> str:
    """
    Determines if choke flow is Critical (sonic) or Sub-critical.
    For gas/oil multiphase, critical ratio is typically (2 / (k + 1))^(k / (k - 1)) ~ 0.55.
    """
    if whp_psi <= 0:
        return "UNKNOWN"
    
    pressure_ratio = flp_psi / whp_psi
    critical_limit = (2.0 / (k_ratio + 1.0)) ** (k_ratio / (k_ratio - 1.0))
    
    if pressure_ratio <= critical_limit:
        return "CRITICAL"
    else:
        return "SUB_CRITICAL"


def calculate_productivity_index(q_oil: float, bhp_psi: float, whp_psi: float) -> float:
    """
    Computes simplified Productivity Index (PI = Q / (BHP - WHP))
    """
    dp = max(1e-5, bhp_psi - whp_psi)
    return q_oil / dp
