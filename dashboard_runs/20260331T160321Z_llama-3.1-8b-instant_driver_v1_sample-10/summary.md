# Dual-Agent Rating Run

## Metadata

| field             | value                                  |
|:------------------|:---------------------------------------|
| input_file        | data/tipped_trips_test_weather.parquet |
| taxi_zone_lookup  | data/lookups/taxi_zone_lookup.csv      |
| model_name        | llama-3.1-8b-instant                   |
| provider_name     | groq                                   |
| prompt_version    | driver_v1                              |
| sample_spec       | 10                                     |
| selection_mode    | first_n_rows                           |
| rows_written      | 10                                     |
| run_timestamp_utc | 2026-03-31T16:03:21.282660+00:00       |

## Rating Summary

| stat   |   agent1_rating |   agent2_rating |   agent_rating_delta |
|:-------|----------------:|----------------:|---------------------:|
| count  |          10     |          10     |               10     |
| mean   |           4.7   |           4.1   |               -0.6   |
| std    |           0.483 |           0.738 |                0.843 |
| min    |           4     |           3     |               -2     |
| 25%    |           4.25  |           4     |               -1     |
| 50%    |           5     |           4     |               -1     |
| 75%    |           5     |           4.75  |                0     |
| max    |           5     |           5     |                1     |

## Delta Distribution

|   delta |   count |
|--------:|--------:|
|      -2 |       1 |
|      -1 |       5 |
|       0 |       3 |
|       1 |       1 |

## Review Table

| service_label   | pickup_zone             | dropoff_zone                |   wait_time_mins |   trip_minutes |   trip_miles |   rider_total_charge | pickup_is_rain   | pickup_is_snow   | time_context_label   | day_context_label   |   agent1_rating | agent1_comment                                                 |   agent2_rating | agent2_comment                                                                                                                         |   agent_rating_delta |
|:----------------|:------------------------|:----------------------------|-----------------:|---------------:|-------------:|---------------------:|:-----------------|:-----------------|:---------------------|:--------------------|----------------:|:---------------------------------------------------------------|----------------:|:---------------------------------------------------------------------------------------------------------------------------------------|---------------------:|
| Uber            | Upper West Side North   | Brooklyn Heights            |              2.9 |           31.8 |         10.8 |                37.12 | True             | False            | late night           | weekend             |               5 | Driver arrived on time and drove safely.                       |               4 | Driver arrived on time, but the long wait for pickup and extra fees were a bit of a hassle.                                            |                   -1 |
| Lyft            | East Village            | Clinton Hill                |              4.4 |           22   |          3.7 |                34.35 | True             | False            | late night           | weekend             |               5 | Driver arrived on time and drove safely.                       |               4 | Driver arrived on time, but the ride was quite expensive due to the late night traffic and rain.                                       |                   -1 |
| Lyft            | Greenwich Village South | East Village                |              8.9 |            5.8 |          0.8 |                14.68 | True             | False            | late night           | weekend             |               4 | Picked me up a bit late, but drove safely and efficiently.     |               5 | Driver arrived promptly in the rain, navigated through Manhattan efficiently, and charged a reasonable fare.                           |                    1 |
| Lyft            | Gramercy                | Murray Hill                 |              5.6 |            4.6 |          0.8 |                15.55 | True             | False            | late night           | weekend             |               4 | Picked me up a bit late, but drove safely and efficiently.     |               4 | Driver arrived on time, but the wait for pickup was a bit long. The ride itself was smooth, but the extra fees were a bit steep.       |                    0 |
| Uber            | Park Slope              | Prospect-Lefferts Gardens   |              1.4 |           15.2 |          2.9 |                13.17 | True             | False            | late night           | weekend             |               5 | Driver arrived promptly and drove safely to the destination.   |               5 | Driver arrived promptly in rainy conditions, drove safely and efficiently to the destination.                                          |                    0 |
| Uber            | East Williamsburg       | Park Slope                  |              5.4 |           31   |          6.8 |                26.89 | True             | False            | late night           | weekend             |               5 | Driver arrived on time and drove safely.                       |               4 | Driver arrived on time, but the ride was delayed due to heavy rain. The driver handled the car well in the rain.                       |                   -1 |
| Uber            | Fort Greene             | Crown Heights North         |              5.9 |           11.2 |          2.2 |                16.99 | True             | False            | late night           | weekend             |               4 | Picked me up a bit late, but drove safely and efficiently.     |               3 | Driver arrived on time, but the ride was quite expensive for the short distance.                                                       |                   -1 |
| Lyft            | Greenwich Village South | East Village                |              5.8 |            8.4 |          1   |                21.61 | True             | False            | late night           | weekend             |               5 | Driver arrived on time and drove safely.                       |               3 | Driver arrived on time, but the trip was quite expensive for the short distance. The rain at pickup didn't seem to affect the service. |                   -2 |
| Uber            | Park Slope              | Cobble Hill                 |              3.4 |            9   |          1.6 |                 8.88 | True             | False            | late night           | weekend             |               5 | Picked me up right on time, drove safely and efficiently.      |               5 | Driver arrived promptly in rainy conditions, drove safely and efficiently to Cobble Hill.                                              |                    0 |
| Uber            | Columbia Street         | Downtown Brooklyn/MetroTech |              1.4 |            6.8 |          2.2 |                11.7  | True             | False            | late night           | weekend             |               5 | Picked me up right on time and drove safely to my destination. |               4 | Driver arrived on time and drove safely in rainy conditions.                                                                           |                   -1 |
