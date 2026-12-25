---
title: FloodEvac
slug: floodevac
translationKey: floodevac
locale: en
summary: 'A Python engine that finds evacuation routes around simulated floods, using the road network and the shape of the terrain.'
problem: 'The shortest road out may be the one under water. A route has to change with the flood.'
contribution: 'I built the pipeline alone: the road graph, the flood model, the router, and the exports for a web map.'
category: 'Geospatial computing'
technologies: ['Python', 'NetworkX', 'GeoPandas', 'Rasterio', 'NumPy', 'SciPy']
featured: true
draft: false
role: 'Sole developer'
status: 'Working prototype'
startDate: 2026-08-13
repositoryUrl: https://github.com/Realitaa/floodevac
order: 5
---

## Overview

FloodEvac turns OpenStreetMap roads into a graph, adds elevation to it, floods the terrain under a chosen scenario, and calculates routes that avoid the water. It runs from the command line and exports its results for a web map.

## Architecture

Each stage reads the output of the one before it: roads become a graph, the graph gets elevation, a flood raster marks each road segment, and the router searches the result. A segment is dry, flooded but passable, risky, or blocked.

## Engineering decisions

**The flood must reach a place to flood it.** Low ground is not enough. A cell counts as flooded only when it lies below the water level and connects to the river through other flooded cells. That keeps isolated hollows dry.

**Water costs time.** The router multiplies the travel time of flooded roads, by 1.25 when passable and by 2 when risky, and leaves blocked roads out. Those factors are assumptions and can be changed.

## Results

The pilot network has 40,509 nodes and 48,776 road segments. In the moderate scenario 80.13% of the segments stay passable. In the severe one it is 62.76%, and the largest connected part of the network shrinks from 8,388 nodes to 6,784.

These are results of a synthetic scenario, not a hydraulic forecast. They say nothing about traffic or how people really move, so they should not be used to plan an evacuation.
