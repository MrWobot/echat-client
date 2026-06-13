import eventEnable from '../../core/eventEnable';
export default class LiveMapMarkerViewModel{
	constructor({latLng, type}){
		eventEnable(this);
		this._latLng = latLng;
		this._type = type;
		this.dispatchRemove = this.dispatchRemove.bind(this);
		this.update = this.update.bind(this);
	}
	get type(){
		return this._type;
	}
	get latLng(){
		return this._latLng;
	}
	update(params){
		const {latLng}=params;
		if(latLng)
			this._latLng = latLng;
		params.type = 'changed';
		this.dispatchEvent(params);
	}
	dispatchRemove(){
		this.dispatchEvent({type:'remove'});
	}
}