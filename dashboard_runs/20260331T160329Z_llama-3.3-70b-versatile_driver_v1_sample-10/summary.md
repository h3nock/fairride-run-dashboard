# Dual-Agent Rating Run

## Metadata

| field             | value                                  |
|:------------------|:---------------------------------------|
| input_file        | data/tipped_trips_test_weather.parquet |
| taxi_zone_lookup  | data/lookups/taxi_zone_lookup.csv      |
| model_name        | llama-3.3-70b-versatile                |
| provider_name     | groq                                   |
| prompt_version    | driver_v1                              |
| sample_spec       | 10                                     |
| selection_mode    | first_n_rows                           |
| rows_written      | 10                                     |
| run_timestamp_utc | 2026-03-31T16:03:29.661787+00:00       |

## Rating Summary

| stat   |   agent1_rating |   agent2_rating |   agent_rating_delta |
|:-------|----------------:|----------------:|---------------------:|
| count  |          10     |          10     |               10     |
| mean   |           3.5   |           3.4   |               -0.1   |
| std    |           1.841 |           1.713 |                0.568 |
| min    |           1     |           1     |               -1     |
| 25%    |           1.5   |           1.75  |                0     |
| 50%    |           4.5   |           4     |                0     |
| 75%    |           5     |           4.75  |                0     |
| max    |           5     |           5     |                1     |

## Delta Distribution

|   delta |   count |
|--------:|--------:|
|      -1 |       2 |
|       0 |       7 |
|       1 |       1 |

## Review Table

| service_label   | pickup_zone             | dropoff_zone                |   wait_time_mins |   trip_minutes |   trip_miles |   rider_total_charge | pickup_is_rain   | pickup_is_snow   | time_context_label   | day_context_label   |   agent1_rating | agent1_comment                                                       |   agent2_rating | agent2_comment                                                                                                                                                            |   agent_rating_delta |
|:----------------|:------------------------|:----------------------------|-----------------:|---------------:|-------------:|---------------------:|:-----------------|:-----------------|:---------------------|:--------------------|----------------:|:---------------------------------------------------------------------|----------------:|:--------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------:|
| Uber            | Upper West Side North   | Brooklyn Heights            |              2.9 |           31.8 |         10.8 |                37.12 | True             | False            | late night           | weekend             |               5 | Quick pickup and smooth ride.                                        |               4 | The driver got me to my destination safely on a rainy late night, the wait was relatively short.                                                                          |                   -1 |
| Lyft            | East Village            | Clinton Hill                |              4.4 |           22   |          3.7 |                34.35 | True             | False            | late night           | weekend             |               3 | The ride was a bit pricey, but it got me where I needed to go.       |               4 | The driver got me to my destination safely on a rainy late night, but the wait for pickup was a bit long and the total charge was higher than expected due to extra fees. |                    1 |
| Lyft            | Greenwich Village South | East Village                |              8.9 |            5.8 |          0.8 |                14.68 | True             | False            | late night           | weekend             |               1 | Long wait for a very short ride and expensive fare.                  |               1 | Long wait for pickup and expensive for such a short trip.                                                                                                                 |                    0 |
| Lyft            | Gramercy                | Murray Hill                 |              5.6 |            4.6 |          0.8 |                15.55 | True             | False            | late night           | weekend             |               1 | Very short trip but extremely overpriced.                            |               1 | The trip was very short but the total charge was $15.55, which seems excessive for a 0.8 mile ride.                                                                       |                    0 |
| Uber            | Park Slope              | Prospect-Lefferts Gardens   |              1.4 |           15.2 |          2.9 |                13.17 | True             | False            | late night           | weekend             |               5 | Quick pickup and smooth ride.                                        |               5 | Quick pickup and smooth ride despite the rain.                                                                                                                            |                    0 |
| Uber            | East Williamsburg       | Park Slope                  |              5.4 |           31   |          6.8 |                26.89 | True             | False            | late night           | weekend             |               5 | The driver arrived quickly and got me to my destination efficiently. |               4 | The driver arrived a bit late, but the rest of the trip was fine.                                                                                                         |                   -1 |
| Uber            | Fort Greene             | Crown Heights North         |              5.9 |           11.2 |          2.2 |                16.99 | True             | False            | late night           | weekend             |               4 | The driver arrived quickly and got me to my destination efficiently. |               4 | The driver arrived a bit late, but the trip was smooth and the fare was reasonable considering the short distance and late night context.                                 |                    0 |
| Lyft            | Greenwich Village South | East Village                |              5.8 |            8.4 |          1   |                21.61 | True             | False            | late night           | weekend             |               1 | The ride was very short but expensive, with high extra fees.         |               1 | Overpriced for such a short trip, especially considering the extra fees.                                                                                                  |                    0 |
| Uber            | Park Slope              | Cobble Hill                 |              3.4 |            9   |          1.6 |                 8.88 | True             | False            | late night           | weekend             |               5 | Quick pickup and smooth ride.                                        |               5 | Quick and efficient ride despite the rain.                                                                                                                                |                    0 |
| Uber            | Columbia Street         | Downtown Brooklyn/MetroTech |              1.4 |            6.8 |          2.2 |                11.7  | True             | False            | late night           | weekend             |               5 | Quick pickup and smooth ride.                                        |               5 | Quick and efficient ride, despite the late night and rainy conditions.                                                                                                    |                    0 |
