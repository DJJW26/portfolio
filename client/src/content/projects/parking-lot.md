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
  - Docker
order: 5
featured: true
repository: https://github.com/DJJW26/traffic_park
---

## What if two drivers pick Space 7?

> **One booking, one conflict**
>
> In the two-phone exercise, both drivers see Space 7 available from 10:00 to 12:00. Only one can get a booking reference for that slot.

The availability screen can be out of date by the time someone taps Confirm. I put the overlap check in PostgreSQL, where reservations and maintenance closures share the same schedule. A booking that ends at noon leaves room for another to start at noon. [Try the two-driver exercise](https://github.com/DJJW26/traffic_park/blob/main/docs/USAGE.md#test-a-booking-conflict)

## Did my booking go through?

The server can save a reservation just as the phone loses its connection. Before sending the request, the app saves a unique key on the phone. When the driver taps **Check and retry**, the app looks up the booking by that key. If it finds nothing, it resends the original request with the same key.

The server handles matching requests one at a time. If the first one succeeded, the second gets the original booking reference. [How the app and database handle competing requests](https://github.com/DJJW26/traffic_park/blob/main/docs/ARCHITECTURE.md#three-ways-requests-can-collide)

## Is the space actually empty?

A reservation can end at noon while the car is still there at 12:05. I track visits separately so the next driver can hold a valid booking while the app blocks check-in until the previous car is checked out. The attendant checks the space in person. [Run a shift](https://github.com/DJJW26/traffic_park/blob/main/docs/USAGE.md#run-a-shift)

I built Park Smart for a single lot. The Android app’s **Explore demo** works offline with sample data. Sign-in and real reservations require the local FastAPI server and PostgreSQL database. [Android setup and project guides](https://github.com/DJJW26/traffic_park/blob/main/docs/README.md)
