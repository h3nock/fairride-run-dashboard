# Dual-Agent Rating Run

## Metadata

| field             | value                                  |
|:------------------|:---------------------------------------|
| input_file        | data/tipped_trips_test_weather.parquet |
| taxi_zone_lookup  | data/lookups/taxi_zone_lookup.csv      |
| model_name        | openai/gpt-oss-20b                     |
| provider_name     | groq                                   |
| prompt_version    | driver_v1                              |
| sample_spec       | 10                                     |
| selection_mode    | first_n_rows                           |
| rows_written      | 10                                     |
| run_timestamp_utc | 2026-03-31T16:03:15.954216+00:00       |

## Rating Summary

| stat   |   agent1_rating |   agent2_rating |   agent_rating_delta |
|:-------|----------------:|----------------:|---------------------:|
| count  |           10    |          10     |               10     |
| mean   |            3.7  |           3.7   |                0     |
| std    |            1.16 |           0.823 |                0.667 |
| min    |            2    |           3     |               -1     |
| 25%    |            3    |           3     |                0     |
| 50%    |            4    |           3.5   |                0     |
| 75%    |            4.75 |           4     |                0     |
| max    |            5    |           5     |                1     |

## Delta Distribution

|   delta |   count |
|--------:|--------:|
|      -1 |       2 |
|       0 |       6 |
|       1 |       2 |

## Review Table

| service_label   | pickup_zone             | dropoff_zone                |   wait_time_mins |   trip_minutes |   trip_miles |   rider_total_charge | pickup_is_rain   | pickup_is_snow   | time_context_label   | day_context_label   |   agent1_rating | agent1_comment                                                                                        |   agent2_rating | agent2_comment                                                                                                 |   agent_rating_delta |
|:----------------|:------------------------|:----------------------------|-----------------:|---------------:|-------------:|---------------------:|:-----------------|:-----------------|:---------------------|:--------------------|----------------:|:------------------------------------------------------------------------------------------------------|----------------:|:---------------------------------------------------------------------------------------------------------------|---------------------:|
| Uber            | Upper West Side North   | Brooklyn Heights            |              2.9 |           31.8 |         10.8 |                37.12 | True             | False            | late night           | weekend             |               5 | Quick pickup and smooth ride.                                                                         |               4 | The driver was on time and the ride was smooth despite the rain.                                               |                   -1 |
| Lyft            | East Village            | Clinton Hill                |              4.4 |           22   |          3.7 |                34.35 | True             | False            | late night           | weekend             |               4 | The ride was on time and the driver was friendly. The fare was a bit high, but it was understandable. |               3 | The ride was a bit longer and expensive, but the driver was courteous and kept the car clean.                  |                   -1 |
| Lyft            | Greenwich Village South | East Village                |              8.9 |            5.8 |          0.8 |                14.68 | True             | False            | late night           | weekend             |               2 | Long wait and high fare for a short trip.                                                             |               3 | The ride was a bit delayed and the fare seemed high for the short distance.                                    |                    1 |
| Lyft            | Gramercy                | Murray Hill                 |              5.6 |            4.6 |          0.8 |                15.55 | True             | False            | late night           | weekend             |               3 | The wait was a bit long and the fare felt high for the short trip.                                    |               3 | Ride was short and the driver was late, but the trip was safe.                                                 |                    0 |
| Uber            | Park Slope              | Prospect-Lefferts Gardens   |              1.4 |           15.2 |          2.9 |                13.17 | True             | False            | late night           | weekend             |               5 | Quick pickup and smooth ride. Great experience!                                                       |               5 | Smooth ride, timely pickup, and no extra fees.                                                                 |                    0 |
| Uber            | East Williamsburg       | Park Slope                  |              5.4 |           31   |          6.8 |                26.89 | True             | False            | late night           | weekend             |               4 | The ride was on time and the driver was courteous. The price was reasonable for the distance.         |               4 | The driver arrived on time and the ride was smooth. No extra fees and the trip was within normal expectations. |                    0 |
| Uber            | Fort Greene             | Crown Heights North         |              5.9 |           11.2 |          2.2 |                16.99 | True             | False            | late night           | weekend             |               3 | The ride was a bit pricey for the distance, but the driver was on time and safe.                      |               3 | The ride was a bit longer than expected and the fare seemed high for the distance.                             |                    0 |
| Lyft            | Greenwich Village South | East Village                |              5.8 |            8.4 |          1   |                21.61 | True             | False            | late night           | weekend             |               2 | The ride was short but the fare was unexpectedly high.                                                |               3 | The ride was timely and the driver was courteous.                                                              |                    1 |
| Uber            | Park Slope              | Cobble Hill                 |              3.4 |            9   |          1.6 |                 8.88 | True             | False            | late night           | weekend             |               4 | Quick pickup and smooth ride. Fare was reasonable for the distance.                                   |               4 | The ride was timely and the driver was courteous. No issues with the trip.                                     |                    0 |
| Uber            | Columbia Street         | Downtown Brooklyn/MetroTech |              1.4 |            6.8 |          2.2 |                11.7  | True             | False            | late night           | weekend             |               5 | Quick pickup, smooth ride, and no extra fees.                                                         |               5 | Smooth ride, timely pickup, and no extra fees.                                                                 |                    0 |
