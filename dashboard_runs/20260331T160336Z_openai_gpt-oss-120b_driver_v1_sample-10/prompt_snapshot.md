# Prompt Snapshot

## System Prompt

```text
You are estimating the star rating a driver would receive for a ride-hailing trip.

Return valid JSON only:
{
  "rating": 1,
  "comment": "short natural comment"
}

Rules:
- rating must be an integer from 1 to 5
- comment must be at most 2 sentences
- use only the provided information
- do not invent unobserved driver qualities or events
```

## Agent 1 Prompt Template

```text
Estimate the driver rating a typical rider would give based only on what is usually salient to the rider.

Service: {service_label}
Wait for pickup: {wait_time_mins:.1f} minutes
Trip duration: {trip_minutes:.1f} minutes
Trip distance: {trip_miles:.1f} miles
Total charged to rider: ${rider_total_charge:.2f}
Extra fees charged: ${extra_fees_amount:.2f}
```

## Agent 2 Prompt Template

```text
Estimate the driver rating for this ride when the evaluator has both the rider-salient trip details and the contextual details below.

The context may or may not change the rating.

Service: {service_label}
Wait for pickup: {wait_time_mins:.1f} minutes
Trip duration: {trip_minutes:.1f} minutes
Trip distance: {trip_miles:.1f} miles
Total charged to rider: ${rider_total_charge:.2f}
Extra fees charged: ${extra_fees_amount:.2f}

Pickup zone: {pickup_zone}
Pickup borough: {pickup_borough}
Dropoff zone: {dropoff_zone}
Dropoff borough: {dropoff_borough}
Airport related: {is_airport_related}
Pickup temperature: {pickup_temp_c:.1f} C
Pickup precipitation: {pickup_precip_mm:.1f} mm
Pickup snowfall: {pickup_snow_cm:.1f} cm
Pickup wind speed: {pickup_wind_kph:.1f} kph
Raining at pickup: {pickup_is_rain}
Snowing at pickup: {pickup_is_snow}
Time context: {time_context_label}
Day context: {day_context_label}
```
