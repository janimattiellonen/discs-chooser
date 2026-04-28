# Discs database structure

I need to store at least the following information:

- name
- type
    - putter
    - midrange
    - fairway driver
    - distance driver
- plastic
- manufacturer
- speed
    - typically 1 to 15
- glide
    - typically 0 to 7
- turn
    - typically -5 to 1
    - some manufacturers allow floats (0.5 etc)
- fade
    - typically 0 to 5
    - some manufacturers allow floats (0.5 etc)

The manufacturer and plastic should have their own respective tables. A disc uses relations to relate to a specific plastic and manufacturer.

