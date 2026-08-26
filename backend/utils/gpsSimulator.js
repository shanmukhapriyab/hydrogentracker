const Shipment = require('../models/Shipment');
const Delivery = require('../models/Delivery');

// Keeps track of active interval timers so we don't double-simulate a shipment
const activeSimulations = new Map();

const TICK_MS = 4000; // move one waypoint every 4 seconds (demo speed)

function startSimulation(shipmentId, io) {
  if (activeSimulations.has(String(shipmentId))) return; // already running

  const timer = setInterval(async () => {
    try {
      const shipment = await Shipment.findById(shipmentId);
      if (!shipment || !shipment.route || shipment.route.length === 0) {
        clearInterval(timer);
        activeSimulations.delete(String(shipmentId));
        return;
      }

      const nextIndex = shipment.currentWaypointIndex + 1;

      if (nextIndex >= shipment.route.length) {
        // reached the final waypoint -> mark delivered
        shipment.status = 'delivered';
        shipment.deliveredAt = new Date();
        shipment.currentLocation = shipment.route[shipment.route.length - 1];
        await shipment.save();

        await Delivery.create({
          shipmentId: shipment._id,
          customerId: shipment.customerId,
          quantityOrderedKg: shipment.quantityKg,
          quantityDeliveredKg: shipment.quantityKg,
          deliveredAt: shipment.deliveredAt
        });

        io.emit('shipment-update', shipment);
        io.emit('delivery-created', { shipmentId: shipment._id });

        clearInterval(timer);
        activeSimulations.delete(String(shipmentId));
        return;
      }

      shipment.currentWaypointIndex = nextIndex;
      shipment.currentLocation = shipment.route[nextIndex];
      shipment.status = 'in-transit';
      await shipment.save();

      io.emit('shipment-location-update', {
        shipmentId: shipment._id,
        currentLocation: shipment.currentLocation,
        status: shipment.status,
        currentWaypointIndex: shipment.currentWaypointIndex
      });
    } catch (err) {
      console.error('GPS simulation error:', err.message);
      clearInterval(timer);
      activeSimulations.delete(String(shipmentId));
    }
  }, TICK_MS);

  activeSimulations.set(String(shipmentId), timer);
}

function stopSimulation(shipmentId) {
  const timer = activeSimulations.get(String(shipmentId));
  if (timer) {
    clearInterval(timer);
    activeSimulations.delete(String(shipmentId));
  }
}

module.exports = { startSimulation, stopSimulation };
