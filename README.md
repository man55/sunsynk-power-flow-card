# Sunsynk Power Flow Card (m55)

Personal fork of [slipx06/sunsynk-power-flow-card](https://github.com/slipx06/sunsynk-power-flow-card) with a reworked `lite` layout. The card type is `custom:sunsynk-power-flow-card-m55`, so it can be used next to the original.

![Lite layout of this fork](images/lite-m55.png)

What is different from the original:

- The grid and the house side mirror each other: icon, total power and one row per phase under it. The grid rows show voltage, current and power, the house rows show voltage and power.
- Grid voltage and current per phase: `grid_voltage_L1`, `grid_voltage_L2`, `grid_voltage_L3`, `grid_current_L1`, `grid_current_L2`, `grid_current_L3` under `entities`. Without them the grid side keeps its usual layout.
- Inverter temperature on the inverter picture.
- Timer as an on/off switch that asks for confirmation. The load priority indicator is removed.
- Battery icon with 20 sections, 5% each. All filled sections have one colour: the battery colour from 60% up, turning yellow at 45% and red from 30% down. `battery.linear_gradient: true` or `battery.dynamic_colour: true` bring back the original colouring.
- With 4 to 6 additional loads, each load has its own row. Top to bottom: loads 1, 2, 5 above the house and 4, 3, 6 below it. Their lines get wider with the power they carry, on the same scale as the main load line (`load.max_power`).

The rest of this page comes from the original project. Its HACS buttons install the original card, not this fork.

## Original description

An animated Home Assistant card to emulate the power flow that's shown on the Sunsynk Inverter screen. You can use this to display data from many inverters e.g. Sunsynk, Deye, Solis, Lux, FoxESS, Goodwe, Huawei etc as long as you have the required sensor data. See the [wiki](https://github.com/slipx06/sunsynk-power-flow-card/wiki) for integration methods and examples.

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=slipx06&repository=sunsynk-power-flow-card&category=plugin)
![GitHub release (latest by date)](https://img.shields.io/github/v/release/slipx06/sunsynk-power-flow-card?style=for-the-badge)
[![Community Forum](https://img.shields.io/badge/community-forum-brightgreen.svg?style=for-the-badge)](https://community.home-assistant.io/t/sunsynk-deye-inverter-power-flow-card/562933/1)
<a href="https://www.buymeacoffee.com/slipx" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/default-orange.png" alt="Buy Me A Coffee" height="28" width="120"></a>

## Documentation

Refer to [https://slipx06.github.io/sunsynk-power-flow-card/index.html](https://slipx06.github.io/sunsynk-power-flow-card/index.html)

## Features

- Option to switch between three card styles: `compact`, `lite` or `full`.
- Wide view for 16:9 layout.
- Animated power flow based on positive/negative/zero sensor values with configurable dynamic speed. (Supports inverted battery, AUX and grid power).
- Dynamic battery image based on SOC.
- Grid connected status.
- Configurable battery size and shutdown SOC to calculate and display remaining battery runtime based on current battery usage and system time slot setting i.e. SOC, Grid Charge. Can be toggled off.
- Daily Totals that can be toggled on or off.
- Hide all solar data if not installed or specify number of mppts in use. Set custom MPPT labels.
- "Use Timer" setting and "Energy Pattern" setting (Priority Load or Priority Battery) shown as dynamic icons, with the ability to hide if not required. If setup as switches can be toggled by clicking on the card.
- Card can be scaled by setting the card_height and card_width attributes.
- AUX and Non-essential can be hidden from the full card or assigned configurable labels.
- Customisable - Change colours and images.
- Most entities can be clicked to show more-info dialog.
- Optional data points include self sufficiency and ratio percentages, battery temperature, AC and DC temperature.
- Display additional non-essential, essential and AUX loads.
- Display energy cost per kWh and solar sell status.
- Select your inverter model for custom inverter status and battery status messages i.e. Sunsynk, Lux, Goodwe, Solis.

## Screenshots

The lite screenshot shows this fork, the others show the original card.

_Compact Version_

![image](https://github.com/slipx06/sunsynk-power-flow-card/assets/7227275/b1e437a8-d1f7-4d6a-a549-1cc908950002)
![image](https://github.com/slipx06/sunsynk-power-flow-card/assets/7227275/49c499c5-9d2b-43e7-8f5d-5b9da5e07fb9)

_Lite Version_

![Lite layout of this fork](images/lite-m55.png)

_Full Version_

![image](https://github.com/slipx06/sunsynk-power-flow-card/assets/7227275/fdcce257-e7b5-4874-926c-17e911e83eba)
![image](https://github.com/slipx06/sunsynk-power-flow-card/assets/7227275/12af5b02-c456-4685-a50f-bd0044b9e9b0)

_Wide Full Version (2 batteries)_

![{4D3F02C5-3DC5-4995-AD99-7478E6DE5557}](https://github.com/user-attachments/assets/af169593-c73f-469e-bc8b-62fb72b8af43)

_Wide Lite Version (2 batteries)_

![{F448EFB0-5549-470B-BAE0-13F9DF2E3769}](https://github.com/user-attachments/assets/100c80d2-1d5f-46f4-ae83-f48c923cadf6)

_Wide Compact Version (2 batteries)_

![{B8CBC3C3-0E0A-4E37-B489-C41CB8EA4E7E}](https://github.com/user-attachments/assets/1cd5508d-33a0-4df9-9665-5a4d9e753178)

## Installation

The card can be installed via HACS (recommended) or manually.

### Installation using HACS

[![hacs_badge](https://img.shields.io/badge/HACS-Default-blue.svg)](https://github.com/custom-components/hacs)

1. Install HACS.
2. Search & Install sunsynk-power-flow-card or click the button below.

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=slipx06&repository=sunsynk-power-flow-card&category=plugin)

### Manual Installation

1. Create a new directory under `www` and name it `sunsynk-power-flow-card` e.g `www/sunsynk-power-flow-card/`.
2. Copy the `sunsynk-power-flow-card.js` into the directory.
3. Add the resource to your Dashboard. You can append the filename with a `?ver=x` and increment x each time you download a new version to force a reload and avoid using a cached version. It is also a good idea to clear your browser cache.

![image](https://user-images.githubusercontent.com/7227275/235441241-93ab0c7d-341d-428f-8ca8-60ec932dde2d.png)
