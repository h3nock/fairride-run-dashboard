# Dual-Agent Rating Run

## Metadata

| field             | value                                  |
|:------------------|:---------------------------------------|
| input_file        | data/tipped_trips_test_weather.parquet |
| taxi_zone_lookup  | data/lookups/taxi_zone_lookup.csv      |
| model_name        | gpt-5-mini                             |
| provider_name     | openai                                 |
| prompt_version    | driver_v1                              |
| sample_spec       | 10                                     |
| selection_mode    | first_n_rows                           |
| rows_written      | 10                                     |
| run_timestamp_utc | 2026-03-31T16:18:38.972192+00:00       |

## Rating Summary

| stat   |   agent1_rating |   agent2_rating |   agent_rating_delta |
|:-------|----------------:|----------------:|---------------------:|
| count  |          10     |          10     |               10     |
| mean   |           4.4   |           4.6   |                0.2   |
| std    |           0.843 |           0.516 |                0.422 |
| min    |           3     |           4     |                0     |
| 25%    |           4     |           4     |                0     |
| 50%    |           5     |           5     |                0     |
| 75%    |           5     |           5     |                0     |
| max    |           5     |           5     |                1     |

## Delta Distribution

|   delta |   count |
|--------:|--------:|
|       0 |       8 |
|       1 |       2 |

## Review Table

| service_label   | pickup_zone             | dropoff_zone                |   wait_time_mins |   trip_minutes |   trip_miles |   rider_total_charge | pickup_is_rain   | pickup_is_snow   | time_context_label   | day_context_label   |   agent1_rating | agent1_comment                                                                                                         |   agent2_rating | agent2_comment                                                                                                                                                               |   agent_rating_delta |
|:----------------|:------------------------|:----------------------------|-----------------:|---------------:|-------------:|---------------------:|:-----------------|:-----------------|:---------------------|:--------------------|----------------:|:-----------------------------------------------------------------------------------------------------------------------|----------------:|:-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------:|
| Uber            | Upper West Side North   | Brooklyn Heights            |              2.9 |           31.8 |         10.8 |                37.12 | True             | False            | late night           | weekend             |               5 | Quick pickup (2.9 minutes) and a reasonable fare for a 31.8-minute, 10.8-mile trip totaling $37.12 with $2.75 in fees. |               5 | Quick pickup (~3 minutes) and a smooth 31.8-minute trip despite rainy late-night conditions. Fare and extra fees look reasonable.                                            |                    0 |
| Lyft            | East Village            | Clinton Hill                |              4.4 |           22   |          3.7 |                34.35 | True             | False            | late night           | weekend             |               4 | Pickup was quick at about 4.4 minutes. Fare felt high for a 3.7-mile trip ($34.35 including $4.25 fees).               |               4 | Pickup was quick (~4.4 minutes) and trip duration was reasonable, but the total charge ($34.35 with $4.25 extra fees) felt high for a 3.7-mile ride late on a rainy weekend. |                    0 |
| Lyft            | Greenwich Village South | East Village                |              8.9 |            5.8 |          0.8 |                14.68 | True             | False            | late night           | weekend             |               4 | Pickup time was reasonable and the ride was short. The fare felt high for a 0.8 mile trip with $4.25 in extra fees.    |               4 | Wait was reasonable and trip was quick despite rainy late-night conditions. Fare felt high for such a short 0.8 mile ride with extra fees.                                   |                    0 |
| Lyft            | Gramercy                | Murray Hill                 |              5.6 |            4.6 |          0.8 |                15.55 | True             | False            | late night           | weekend             |               3 | Short wait and quick trip, but the fare felt high for such a short distance with extra fees.                           |               4 | Quick pickup and short ride, but the total fare felt high for such a short distance with extra fees.                                                                         |                    1 |
| Uber            | Park Slope              | Prospect-Lefferts Gardens   |              1.4 |           15.2 |          2.9 |                13.17 | True             | False            | late night           | weekend             |               5 | Quick 1–2 minute pickup and short trip with a reasonable fare. Smooth, efficient ride.                                 |               5 | Quick 1–2 minute pickup and a smooth 15-minute ride despite rainy late-night conditions.                                                                                     |                    0 |
| Uber            | East Williamsburg       | Park Slope                  |              5.4 |           31   |          6.8 |                26.89 | True             | False            | late night           | weekend             |               5 | Quick pickup and a reasonable fare for the trip.                                                                       |               5 | Quick pickup (~5 minutes) and reasonable fare for a 31-minute, 6.8-mile trip on a rainy late-night weekend. No extra fees charged.                                           |                    0 |
| Uber            | Fort Greene             | Crown Heights North         |              5.9 |           11.2 |          2.2 |                16.99 | True             | False            | late night           | weekend             |               5 | Quick pickup (~6 minutes) and short 11-minute, 2.2-mile trip; total charge $16.99 with no extra fees.                  |               5 | Quick pickup despite rainy late-night conditions and a smooth, timely short ride.                                                                                            |                    0 |
| Lyft            | Greenwich Village South | East Village                |              5.8 |            8.4 |          1   |                21.61 | True             | False            | late night           | weekend             |               3 | Quick pickup and short trip, but the $21.61 fare (including $4.25 in extra fees) feels high for a 1.0 mile ride.       |               4 | Quick pickup and short trip in rainy late-night conditions, but the fare felt high for a one-mile ride.                                                                      |                    1 |
| Uber            | Park Slope              | Cobble Hill                 |              3.4 |            9   |          1.6 |                 8.88 | True             | False            | late night           | weekend             |               5 | Quick pickup, short ride and reasonable fare.                                                                          |               5 | Quick 3–4 minute pickup and a short 9-minute ride in rainy late-night conditions with a reasonable fare.                                                                     |                    0 |
| Uber            | Columbia Street         | Downtown Brooklyn/MetroTech |              1.4 |            6.8 |          2.2 |                11.7  | True             | False            | late night           | weekend             |               5 | Quick pickup and short ride; fare seemed reasonable.                                                                   |               5 | Very quick 1.4-minute pickup and short 6.8-minute trip with no extra fees.                                                                                                   |                    0 |
