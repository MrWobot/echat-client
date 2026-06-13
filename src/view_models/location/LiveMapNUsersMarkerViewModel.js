import MarkerType from '../../enums/MarkerType';
import LiveMapMarkerViewModel from './LiveMapMarkerViewModel';
export default class LiveMapNUsersMarkerViewModel extends LiveMapMarkerViewModel{
	constructor({map, nEntries, lat, lng, quadrant}){
		super({map, latLng:{lat, lng},
			type: MarkerType.NUsers});
		this._nEntries = nEntries;
		this._quadrant = quadrant;
		this.update = this.update.bind(this);
	}
	get quadrant(){
		return this._quadrant;
	}
	get nEntries(){
		return this._nEntries;
	}
	get nEntriesString(){
		return this._nEntries>99?'99+':String(this._nEntries);
	}
	update({nEntries}){
		super.update({});
	}
}