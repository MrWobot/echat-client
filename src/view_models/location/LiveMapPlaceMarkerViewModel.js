import eventEnable from '../../core/eventEnable';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import AbstractLocation from '../../messages/AbstractLocation';
import Handles from '../../core/Handles';
import MarkerType from '../../enums/MarkerType';
import PlaceType from '../../enums/PlaceType';
import LiveMapMarkerViewModel from './LiveMapMarkerViewModel';
import LocationPickerMenuViewModel from './LocationPickerMenuViewModel';
let instance = null;
export default class LiveMapPlaceMarkerViewModel extends LiveMapMarkerViewModel{
	constructor({latLng, placeId, title, placeType}){
		super({latLng,
			type: MarkerType.Place});
		this.toJSON = this.toJSON.bind(this);
		this.editPosition = this.editPosition.bind(this);
		this.remove = this.remove.bind(this);
		this.dispose = this.dispose.bind(this);
		this.clicked = this.clicked.bind(this);
		this._placeId = placeId;
		this._placeType = placeType;
		this._title = title;
		exposeBinding(this, 'title', ()=>this.title, (value)=>this.title = value);
		exposeBinding(this, 'latLng', ()=>this.latLng, (value)=>this.latLng = value);
		exposeBinding(this, 'active', ()=>this.active, (value)=>this.active = value);
		exposeBinding(this, 'placeType', ()=>this.placeType,
			(value)=>this.placeType = value);
		exposeBinding(this, 'placeTypes', ()=>this.placeTypes);
	}
	get hovering(){
		return this._hovering;
	}
	set latestEvent(value){
		this._latestEvent = value;
	}
	set hovering(value){
		if(this._hovering === value)return;
		this._hovering = value;
		this.dispatchEvent({
			type:'hoveringChanged', 
			hovering:value, 
			e:this._latestEvent?.originalEvent, 
			sender:this
		});
	}
	get placeTypes(){
		return PlaceType.getTextValueObjects();
	}
	get placeType(){
		return this._placeType;
	}
	set placeType(value){
		if(this._placeType===value)return;
		this._placeType = value;
		this.bindingsHandler.changed('placeType', value);
	}
	get active(){
		return this._active;
	}
	set active(value){
		if(this._active===value)return;
		this._active = value;
		this.bindingsHandler.changed('active', value);
	}
	get latLng(){
		return this._latLng;
	}
	set latLng(value){
		if(this._latLng===value)return;
		this._latLng = value;
		this.bindingsHandler.changed('latLng', value);
		this.dispatchEvent({type:'changed'});
	}
	get placeId(){
		return this._placeId;
	}
	get title(){
		return this._title;
	}
	set title(value){
		if(this._title===value)return;
		this._title = value;
		this.bindingsHandler.changed('title', value);
		this.dispatchEvent({type:'changed'});
	}
	editPosition(){
		const abstractLocation = this.latLng?{
				latLng:this.latLng
			}:null;
		LocationPickerMenuViewModel.show({
			abstractLocation,
			save:({latLng})=>{
				this.latLng = latLng;
		}});	
	}
	clicked(){
		this.dispatchEvent({type:'clicked', marker:this});
	}
	remove(){
		this.dispatchRemove();
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
	toJSON(){
		const {latLng, placeId, title, placeType} = this;
		return {latLng, placeId, title, placeType};
	}
	static createNew({
		latLng,
		title,
		placeType
	}){
		return new LiveMapPlaceMarkerViewModel({
			title,
			latLng,
			placeId:new Date().getTime(),
			placeType:placeType?placeType:PlaceType.Food
		});
	}
}