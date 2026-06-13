import LocationMathsHelper from '../maths/LocationMathsHelper';
export default class GoogleMapHelper{
	static getDistanceBetweenLatLngsMeters(p1, p2) {		
		return LocationMathsHelper.getDistanceBetweenLatLngsMeters(p1.lat(), p1.lng(), p2.lat(), p2.lng());
	}
}