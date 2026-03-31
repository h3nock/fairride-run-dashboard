# Dual-Agent Rating Run

## Metadata

| field             | value                                  |
|:------------------|:---------------------------------------|
| input_file        | data/tipped_trips_test_weather.parquet |
| taxi_zone_lookup  | data/lookups/taxi_zone_lookup.csv      |
| model_name        | openai/gpt-oss-120b                    |
| provider_name     | groq                                   |
| prompt_version    | driver_v1                              |
| sample_spec       | 10                                     |
| selection_mode    | first_n_rows                           |
| rows_written      | 10                                     |
| run_timestamp_utc | 2026-03-31T16:03:36.523971+00:00       |

## Rating Summary

| stat   |   agent1_rating |   agent2_rating |   agent_rating_delta |
|:-------|----------------:|----------------:|---------------------:|
| count  |          10     |          10     |               10     |
| mean   |           4.1   |           4.1   |                0     |
| std    |           0.738 |           0.316 |                0.816 |
| min    |           3     |           4     |               -1     |
| 25%    |           4     |           4     |               -0.75  |
| 50%    |           4     |           4     |                0     |
| 75%    |           4.75  |           4     |                0.75  |
| max    |           5     |           5     |                1     |

## Delta Distribution

|   delta |   count |
|--------:|--------:|
|      -1 |       3 |
|       0 |       4 |
|       1 |       3 |

## Review Table

| service_label   | pickup_zone             | dropoff_zone                |   wait_time_mins |   trip_minutes |   trip_miles |   rider_total_charge | pickup_is_rain   | pickup_is_snow   | time_context_label   | day_context_label   |   agent1_rating | agent1_comment                                                                                                       |   agent2_rating | agent2_comment                                                                                                                                                          |   agent_rating_delta |
|:----------------|:------------------------|:----------------------------|-----------------:|---------------:|-------------:|---------------------:|:-----------------|:-----------------|:---------------------|:--------------------|----------------:|:---------------------------------------------------------------------------------------------------------------------|----------------:|:------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------:|
| Uber            | Upper West Side North   | Brooklyn Heights            |              2.9 |           31.8 |         10.8 |                37.12 | True             | False            | late night           | weekend             |               4 | The driver arrived quickly and the trip was smooth, though the fare felt a bit high.                                 |               5 | The driver arrived promptly despite the rain and provided a smooth ride.                                                                                                |                    1 |
| Lyft            | East Village            | Clinton Hill                |              4.4 |           22   |          3.7 |                34.35 | True             | False            | late night           | weekend             |               3 | The pickup was reasonably quick, but the high fare for a short trip may leave the rider feeling the price was steep. |               4 | The driver arrived promptly and completed the trip without issues despite the rainy late‑night conditions.                                                              |                    1 |
| Lyft            | Greenwich Village South | East Village                |              8.9 |            5.8 |          0.8 |                14.68 | True             | False            | late night           | weekend             |               3 | The ride was quick but the fare felt high for such a short trip.                                                     |               4 | The driver completed a short trip despite rainy late‑night conditions, and the fare seemed reasonable.                                                                  |                    1 |
| Lyft            | Gramercy                | Murray Hill                 |              5.6 |            4.6 |          0.8 |                15.55 | True             | False            | late night           | weekend             |               4 | Quick pickup and short ride, but the fare felt high for the distance.                                                |               4 | The driver arrived promptly despite the rain and completed the short trip efficiently.                                                                                  |                    0 |
| Uber            | Park Slope              | Prospect-Lefferts Gardens   |              1.4 |           15.2 |          2.9 |                13.17 | True             | False            | late night           | weekend             |               5 | Quick pickup and smooth short ride, fare felt fair.                                                                  |               4 | The driver arrived quickly and completed the short trip smoothly despite the rainy, windy conditions.                                                                   |                   -1 |
| Uber            | East Williamsburg       | Park Slope                  |              5.4 |           31   |          6.8 |                26.89 | True             | False            | late night           | weekend             |               4 | The ride was timely and the fare matched expectations.                                                               |               4 | The ride was on time and the fare seemed appropriate for the distance and conditions.                                                                                   |                    0 |
| Uber            | Fort Greene             | Crown Heights North         |              5.9 |           11.2 |          2.2 |                16.99 | True             | False            | late night           | weekend             |               4 | The driver arrived promptly and the short trip was smooth.                                                           |               4 | The ride was timely and the fare reasonable despite the rainy late‑night conditions.                                                                                    |                    0 |
| Lyft            | Greenwich Village South | East Village                |              5.8 |            8.4 |          1   |                21.61 | True             | False            | late night           | weekend             |               4 | The ride was quick and the fare was as expected.                                                                     |               4 | The driver arrived promptly despite the rain and completed the short trip efficiently. The fare seemed high for the distance, but overall the service was satisfactory. |                    0 |
| Uber            | Park Slope              | Cobble Hill                 |              3.4 |            9   |          1.6 |                 8.88 | True             | False            | late night           | weekend             |               5 | Quick pickup and smooth short ride, no extra fees.                                                                   |               4 | The driver arrived quickly and the trip was smooth despite the rainy, windy night.                                                                                      |                   -1 |
| Uber            | Columbia Street         | Downtown Brooklyn/MetroTech |              1.4 |            6.8 |          2.2 |                11.7  | True             | False            | late night           | weekend             |               5 | Quick pickup and smooth short ride, everything went well.                                                            |               4 | The driver completed a short trip smoothly despite the rainy, late‑night conditions.                                                                                    |                   -1 |
