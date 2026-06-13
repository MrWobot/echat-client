import MathsHelper from './MathsHelper';
export default class LocationMathsHelper{
	static getDistanceBetweenLatLngsMeters(lat1, lng1, lat2, lng2) {		
		var R = 6378137; // Earth’s mean radius in meter
		var dLat = MathsHelper.degToRad(lat2 - lat1);
		var dLong = MathsHelper.degToRad(lng2 - lng1);
		var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
		Math.cos(MathsHelper.degToRad(lat1)) * Math.cos(MathsHelper.degToRad(lat2)) *
		Math.sin(dLong / 2) * Math.sin(dLong / 2);
		var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
		var d = R * c;
		return d; // returns the distance in meter
	}
}