# Dual-Agent Rating Run

## Metadata

| field             | value                                  |
|:------------------|:---------------------------------------|
| input_file        | data/tipped_trips_test_weather.parquet |
| taxi_zone_lookup  | data/lookups/taxi_zone_lookup.csv      |
| model_name        | gpt-4o-mini                            |
| provider_name     | openai                                 |
| prompt_version    | driver_v1                              |
| sample_spec       | 10                                     |
| selection_mode    | first_n_rows                           |
| rows_written      | 10                                     |
| run_timestamp_utc | 2026-03-31T16:13:36.208573+00:00       |

## Rating Summary

| stat   |   agent1_rating |   agent2_rating |   agent_rating_delta |
|:-------|----------------:|----------------:|---------------------:|
| count  |          10     |          10     |               10     |
| mean   |           3.1   |           3     |               -0.1   |
| std    |           0.876 |           0.667 |                0.568 |
| min    |           2     |           2     |               -1     |
| 25%    |           2.25  |           3     |                0     |
| 50%    |           3     |           3     |                0     |
| 75%    |           4     |           3     |                0     |
| max    |           4     |           4     |                1     |

## Delta Distribution

|   delta |   count |
|--------:|--------:|
|      -1 |       2 |
|       0 |       7 |
|       1 |       1 |

## Review Table

| service_label   | pickup_zone             | dropoff_zone                |   wait_time_mins |   trip_minutes |   trip_miles |   rider_total_charge | pickup_is_rain   | pickup_is_snow   | time_context_label   | day_context_label   |   agent1_rating | agent1_comment                                                                                                                                     |   agent2_rating | agent2_comment                                                                                                                             |   agent_rating_delta |
|:----------------|:------------------------|:----------------------------|-----------------:|---------------:|-------------:|---------------------:|:-----------------|:-----------------|:---------------------|:--------------------|----------------:|:---------------------------------------------------------------------------------------------------------------------------------------------------|----------------:|:-------------------------------------------------------------------------------------------------------------------------------------------|---------------------:|
| Uber            | Upper West Side North   | Brooklyn Heights            |              2.9 |           31.8 |         10.8 |                37.12 | True             | False            | late night           | weekend             |               3 | The wait time was reasonable, but the trip duration felt a bit long for the distance. The total charge was higher than expected due to extra fees. |               3 | The driver arrived in a reasonable time despite the rain. The trip was smooth, but the cost felt a bit high for the distance.              |                    0 |
| Lyft            | East Village            | Clinton Hill                |              4.4 |           22   |          3.7 |                34.35 | True             | False            | late night           | weekend             |               3 | The wait for pickup was reasonable, but the total cost felt a bit high for the distance traveled. Overall, it was an average experience.           |               3 | The driver was on time despite the rainy conditions. Overall, the ride was satisfactory but could have been improved.                      |                    0 |
| Lyft            | Greenwich Village South | East Village                |              8.9 |            5.8 |          0.8 |                14.68 | True             | False            | late night           | weekend             |               2 | The wait for pickup was quite long. The total charge felt excessive for such a short trip.                                                         |               2 | The wait for pickup was quite long, especially in the rain. The trip was short, but the extra fees felt excessive.                         |                    0 |
| Lyft            | Gramercy                | Murray Hill                 |              5.6 |            4.6 |          0.8 |                15.55 | True             | False            | late night           | weekend             |               2 | The wait time was longer than expected. The total charge felt high for such a short trip.                                                          |               3 | The driver arrived in a reasonable time despite the rain. The trip was short, but the extra fees may have affected the overall experience. |                    1 |
| Uber            | Park Slope              | Prospect-Lefferts Gardens   |              1.4 |           15.2 |          2.9 |                13.17 | True             | False            | late night           | weekend             |               4 | The driver arrived quickly and the trip was smooth. The fare was reasonable for the distance traveled.                                             |               4 | The driver arrived promptly despite the rainy conditions. The trip was smooth and efficient.                                               |                    0 |
| Uber            | East Williamsburg       | Park Slope                  |              5.4 |           31   |          6.8 |                26.89 | True             | False            | late night           | weekend             |               4 | The wait for pickup was a bit longer than average, but the trip was smooth and reasonably priced. Overall, a good experience.                      |               3 | The driver arrived in a reasonable time despite the rain. The trip duration and distance were acceptable for the fare charged.             |                   -1 |
| Uber            | Fort Greene             | Crown Heights North         |              5.9 |           11.2 |          2.2 |                16.99 | True             | False            | late night           | weekend             |               3 | The wait time was a bit longer than average, but the trip itself was smooth. The fare was reasonable for the distance traveled.                    |               3 | The driver arrived in a timely manner despite the rain. The trip was smooth and uneventful.                                                |                    0 |
| Lyft            | Greenwich Village South | East Village                |              5.8 |            8.4 |          1   |                21.61 | True             | False            | late night           | weekend             |               2 | The wait for pickup was longer than expected. The total charge felt high for a short trip.                                                         |               2 | The wait for pickup was longer than expected, and it was raining during the ride. The overall experience could have been better.           |                    0 |
| Uber            | Park Slope              | Cobble Hill                 |              3.4 |            9   |          1.6 |                 8.88 | True             | False            | late night           | weekend             |               4 | The driver arrived in a reasonable time and the trip was smooth. The fare was fair for the distance traveled.                                      |               3 | The driver was on time despite the rain. The trip was smooth and the fare was reasonable.                                                  |                   -1 |
| Uber            | Columbia Street         | Downtown Brooklyn/MetroTech |              1.4 |            6.8 |          2.2 |                11.7  | True             | False            | late night           | weekend             |               4 | The driver arrived quickly and the trip was efficient. The fare was reasonable for the distance traveled.                                          |               4 | The driver arrived quickly despite the rain. The trip was smooth and efficient.                                                            |                    0 |
