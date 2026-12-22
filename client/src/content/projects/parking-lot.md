---
title: Park Smart
art: parking-lot.svg
summary: An Android app for reserving a parking space, with a shared schedule for drivers and lot attendants.
category: Mobile & backend
role: Full-stack developer
stack:
  - Flutter
  - Dart
  - FastAPI
  - PostgreSQL
order: 5
featured: false
repository: https://github.com/DJJW26/traffic_park
---

## Two drivers, one space

Two drivers can see the same space on their phones before either confirms. I made PostgreSQL enforce the rule that a space can have only one active reservation or maintenance closure at a time. A booking from 10:00 to 12:00 blocks an 11:30 arrival, but the next driver can start at 12:00. [See the database constraint](https://github.com/DJJW26/traffic_park/blob/main/server/migrations/002_bookings.sql)

## What if the reply never arrives?

The server can save a booking just as the phone loses its connection. In Park Smart, the driver can choose **Check and retry**. The app sends the same request key, and the API returns the original reference if the booking already exists. [See the concurrency tests](https://github.com/DJJW26/traffic_park/blob/main/server/tests/test_bookings.py)

## At the lot

The driver pays on arrival. Attendants can find a booking by reference or space, check vehicles in and out, record no-shows and close spaces for maintenance. Checking out early leaves the original time window reserved.

I built Park Smart for a single lot. The Android app’s **Explore demo** works offline with sample data. Sign-in and real reservations require the local FastAPI server and PostgreSQL database. [Android test build and setup](https://github.com/DJJW26/traffic_park#install-the-android-test-app)
