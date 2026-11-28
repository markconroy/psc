# PanSpeed

PanSpeed is a browser-based personal speed camera. It estimates a vehicle's
average speed between two shots using the phone's orientation, the time between
captures and the distance from the phone to the vehicle's lane.

**The result is an estimate, not an official or calibrated speed measurement.**
Use it from a safe position away from traffic.

## Requirements

- A phone or other device with a camera and orientation sensor.
- A browser that supports camera access and device orientation events. Some
  browsers or devices may not provide usable orientation data.
- Camera and, where requested, orientation permission.
- A secure context, typically HTTPS. Camera and sensor access may not work
  when opening the files directly or over an unsecured connection.

The app is available at [psc.mark.ie](https://psc.mark.ie/). It is a static
site: there is no Node.js dependency, build step or application server.

## How to use

1. Stand safely beside a straight road. Enter the perpendicular distance in
   metres from your position to the lane the vehicle will travel in. The
   default is 6 m.
2. Select **Enable Camera & Sensors** and grant the requested permissions.
3. Point the camera straight across the road, perpendicular to the lane, and
   select **Set Road Perpendicular (0°)**. Wait for the sensor if prompted.
4. Stay in the same position and pan to follow the vehicle, keeping it at the
   crosshair.
5. Select **Capture Shot 1** as the vehicle approaches your position, then
   **Capture Shot 2** as it passes or moves away. Alternatively, take the
   first shot as it passes and the second farther down the road.
6. Review the speed, photographs and measurements under **Capture history**.
   Repeat for additional vehicles. Setting a new perpendicular baseline
   cancels an unfinished first shot.

Keep the phone in the same position and orientation apart from panning. For
meaningful results, the vehicle should remain in the same straight lane and
the distance should be entered before the second shot.

## How the estimate works

The app records the relative orientation and a timestamp when each shot is
taken. For each angle, it projects a position along the road using
`distance to lane × tan(relative angle)`. It takes the absolute difference
between the two projected positions and divides it by the elapsed time. The
result is converted from metres per second to kilometres per hour.

This is the **average speed between the two captures**, not an instantaneous
speed. Accuracy depends on the lane distance, baseline alignment, sensor
readings, steady panning and the timing of the taps. The estimate becomes
especially sensitive to angle errors near 90° from the perpendicular.
The photos are recorded for review; the app does not analyse them to find the
vehicle or calculate its speed.

## Photos and privacy

Each completed capture shows both photos, their relative angles, estimated
speed, distance travelled, elapsed time and the entered lane distance. Newer
captures appear first.

Photos and measurements are kept in the current page only. Reloading or
closing it clears the history; the app has no save, export or upload feature.
The app's code does not use analytics, cookies or browser storage. The browser
may cache site files, and the hosting provider may record requests for them.
Camera and orientation permissions can be managed in browser or device
settings. Select **Privacy** in the header to view this information in the app.

## Troubleshooting

- **Camera or orientation permission denied:** allow the relevant permissions
  in your browser or device settings, then try again.
- **Waiting for compass sensor:** check that the device and browser expose
  orientation data and that sensor permission is enabled.
- **Camera does not start:** use HTTPS and check that the camera is available
  and permitted. The capture controls become available once a video frame is
  ready.
- **Unexpected speed:** check the lane distance and perpendicular baseline,
  keep the vehicle centred, and avoid measurements close to a 90° angle.

## Project files

- [`index.html`](./index.html): page, instructions, sharing metadata and
  structured data.
- [`style.css`](./style.css): responsive interface styling.
- [`script.js`](./script.js): camera, orientation, capture and calculations.
- [`assets/`](./assets/): favicon and social preview image, including its SVG
  source.
- [`CNAME`](./CNAME): configured publishing domain.

Publish the files together to a static HTTPS host. If the domain changes,
update the Open Graph and structured-data URLs in `index.html`. The project
does not currently include a service worker or offline caching.
