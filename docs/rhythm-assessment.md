# Rhythm grading revision

Every answer must contain exactly the expected number of sounding attacks. Silent rests and tied continuation heads do not count as attacks. An incomplete or excess answer cannot pass (overall score capped below 80); the result explains expected versus performed taps. The 80% threshold applies to timing once attack count is correct.

Ordered onset alignment still uses one global tempo, with ±40% tempo flexibility for full phrases. Very short two-attack one-beat examples use ±10%, because a single interval cannot independently identify tempo and distinguish a different note value. Local timing tolerance is unchanged.

To prevent the numerous repetitions of one interval type from masking a different long/short interval or rest/tied span, the score also balances accuracy across distinct expected inter-onset durations. A gap matches only if its two expected attacks align to adjacent performed taps and its duration is within local tolerance and 20% of the expected gap. The score is the smaller of onset accuracy and balanced interval accuracy. Uniform patterns retain onset scoring. This checks rhythm proportions, not just whether most timestamps can align.

Completion now observes the full final note/rest/tied tail at the fitted tempo, plus 120 ms, before declaring a perfect answer. Extra taps during that tail remain answer events. More than the required count is irrecoverable and can finish as a failed answer promptly. Existing first-tap anchoring and metronome behavior are preserved.

Regression examples: eighths played as dotted eighths; 4/4 level 1 exercise 49 played evenly; 6/8 level 1 exercise 18 played evenly; every shipped exercise with one missing/extra tap; and correct performances at both tempo-flex limits.

Touch jitter correction: a completely matched answer is no longer penalized again by the interval-type check. The local timing tolerance has a 35 ms touch floor, capped at 45% of the smallest actual attack interval. This tolerates realistic 20–30 ms finger timing while keeping neighboring subdivisions distinguishable. Interval-type checks still protect partial matches against flat tapping; exact attack count remains mandatory.
