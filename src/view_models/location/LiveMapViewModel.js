import eventEnable from '../../core/eventEnable';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import LocationMathsHelper from '../../maths/LocationMathsHelper';
import AbstractLocation from '../../messages/AbstractLocation';
import Handles from '../../core/Handles';
import MapLayerStyles from '../../enums/MapLayerStyles';
import FrequencyLimitedCallback from '../../core/FrequencyLimitedCallback';
//With 3 and 0.666 it loads markers for a radius 3 times what is visible, then when it travels 2x visible radius it begins loading next
//As proportion of last radius markers were updated for
let instance = null;
export default class LiveMapViewModel{
	constructor({loadMarkers, getRawMarkerUniqueId, createMarker,
	dynamicLoadMarkers, zoom, key, autocomplete}){
		this._key = key;
		eventEnable(this);
		if(isNullOrUndefined(zoom))
			zoom = 16;
		this._zoom = zoom;
		this._autocomplete = autocomplete;
		this._loadMarkers = loadMarkers;
		this._getRawMarkerUniqueId = getRawMarkerUniqueId;
		this._createMarker = createMarker;
		this._dynamicLoadMarkers = dynamicLoadMarkers;
		this.dispose = this.dispose.bind(this);
		this.load = this.load.bind(this);
		this._setBusy = this._setBusy.bind(this);
		this._dispatchMarkerAdded = this._dispatchMarkerAdded.bind(this);
		this.updateMarkersIfNeedTo = this.updateMarkersIfNeedTo.bind(this);
		this._needToUpdateMarkers = this._needToUpdateMarkers.bind(this);
		this._updateMarkers = this._updateMarkers.bind(this);
		this._handleNewMarkers = this._handleNewMarkers.bind(this);
		this.finishedLoading = this.finishedLoading.bind(this);
		this.addMarker = this.addMarker.bind(this);
		this.clearMarkers = this.clearMarkers.bind(this);
		this._mapMarkerUniqueIdToCurrentMarker = new Map();
		this._whenLoaded = [];
		this._layerStyle = MapLayerStyles.AerialWithLabelsOnDemand;
		exposeBinding(this, 'latLng', ()=>this.latLng, (value)=>this.latLng = value);
		exposeBinding(this, 'zoom', ()=>this.zoom, (value)=>this.zoom = value);
		exposeBinding(this, 'busy', ()=>this.busy, (value)=>this.busy = value);
		exposeBinding(this, 'formattedAddress', ()=>this.formattedAddress, (value)=>this.formattedAddress = value);
		exposeBinding(this, 'addressComponents', ()=>this.addressComponents, (value)=>this.addressComponents = value);
		exposeBinding(this, 'activeMarker', ()=>this.activeMarker);
		exposeBinding(this, 'layerStyle', ()=>this.layerStyle, (value)=>this.layerStyle = value);
		exposeBinding(this, 'textSearchExpanded', ()=>this.textSearchExpanded, (value)=>this.textSearchExpanded = value);
	}
	get autocomplete(){
		return this._autocomplete;
	}
	get key(){
		return this._key;
	}
	get markers(){
		return Array.from(this._mapMarkerUniqueIdToCurrentMarker.values());
	}
	get latLng(){
		return this._latLng;
	}
	set latLng(value){
		if(this._latLng===value)return;
		if(!isNullOrUndefined(value)){
			if(typeof(value.lat)==='function'||typeof(value.lng)==='function')
				throw new Error('was function');
		}
		this._latLng = value;
		this.bindingsHandler.changed('latLng', value);
		if(this._dynamicLoadMarkers)
			setTimeout(this.updateMarkersIfNeedTo, 0);
	}
	get textSearchExpanded(){
		return this._textSearchExpanded;
	}
	set textSearchExpanded(value){
		if(this._textSearchExpanded===value)return;
		this._textSearchExpanded = value;
		this.bindingsHandler.changed('textSearchExpanded', value);
	}
	get formattedAddress(){
		return this._formattedAddress;
	}
	set formattedAddress(value){
		if(this._formattedAddress===value)return;
		this._formattedAddress = value;
		this.bindingsHandler.changed('formattedAddress', value);
	}
	get addressComponents(){
		return this._addressComponents;
	}
	set addressComponents(value){
		if(this._addressComponents===value)return;
		this._addressComponents = value;
		this.bindingsHandler.changed('addressComponents', value);
	}
	get busy(){
		return this._busy;
	}
	_setBusy(value){
		if(this._busy === value)return;
		this._busy = value;
		this.bindingsHandler.changed('busy', value);
	}
	get zoom(){
		return this._zoom;
	}
	set zoom(value){
		if(this._zoom===value)return;
		this._zoom = value;
		this._distanceTravelledUpdateMarkersAt = null;
		this.bindingsHandler.changed('zoom', value);
	}
	get bounds(){
		return this._bounds;
	}
	set bounds(value){
		this._bounds = value;
	}
	get activeMarker(){
		return this._activeMarker;
	}
	set activeMarker(value){
		if(this._activeMarker===value)return;
		this._activeMarker = value;
		this.bindingsHandler.changed('activeMarker', value);
	}
	get layerStyle(){
		return this._layerStyle;
	}
	set layerStyle(value){
		if(this._layerStyle === value) return;
		this._layerStyle = value;
		this.bindingsHandler.changed('layerStyle', value);
	}
	load({abstractLocation, latLng, markers, layerStyle, zoom}){
		if(!isNullOrUndefined(abstractLocation)){
			latLng = abstractLocation.latLng;
		}
		if(Array.isArray(latLng)){
			latLng = {lat:latLng[0], lng:latLng[1]};
		}
		else{
			if(isNullOrUndefined(latLng.lat)||isNullOrUndefined(latLng.lat))
				throw new Error('Invalid latLng');
		}
		this.latLng = latLng;
		if(!isNullOrUndefined(zoom))
			this.zoom = zoom;
		this.clearMarkers();
		if(markers)
			this._handleNewMarkers({markers});
		if(layerStyle){
			this.layerStyle = layerStyle;
		}
	}
	clearMarkers(){
		const markers = Array.from(this._mapMarkerUniqueIdToCurrentMarker.values());
		markers.forEach(m=>{
			m.dispatchRemove();
			if(m.dispose)
				m.dispose();
		});
		this._mapMarkerUniqueIdToCurrentMarker.clear();
	}
	addMarker(newMarker, unseenMarkers/* internal only*/){
		if(isNullOrUndefined(newMarker))
			throw new Error('null argument');
		const uniqueId = this._getRawMarkerUniqueId(newMarker);
		let marker = this._mapMarkerUniqueIdToCurrentMarker.get(uniqueId);
		if(!isNullOrUndefined(marker)){
			unseenMarkers.delete(uniqueId);
			marker.update(newMarker);
		}
		else{
			marker = this._createMarker(newMarker);
			this._mapMarkerUniqueIdToCurrentMarker.set(uniqueId, marker);
			let disposeRemoveHandler;
			disposeRemoveHandler = marker.addEventListener('remove', ()=>{
				disposeRemoveHandler();
				this._mapMarkerUniqueIdToCurrentMarker.delete(uniqueId);			
			})
			this._dispatchMarkerAdded(marker);
		}
	}
	removeMarker(marker){
		const uniqueId = this._getRawMarkerUniqueId(marker);
		this._mapMarkerUniqueIdToCurrentMarker.delete(uniqueId);
		marker.dispatchRemove();
		if(marker.dispose)
			marker.dispose();
	}
	finishedLoading(){
		this._loaded = true;
		if(isNullOrUndefined(this._whenLoaded)||this._whenLoaded.length<1)return;
		this._whenLoaded.forEach(r=>r());
	}
	updateMarkersIfNeedTo(){
		if(!this._loaded){
			if(this._scheduledUpdateMarkersIfNeedToForWhenFinishedLoading)
				return;
			this._whenLoaded.push(this.updateMarkersIfNeedTo);
			this._scheduledUpdateMarkersIfNeedToForWhenFinishedLoading = true;
			return;
		}
		if(this._updatingMarkers)return;
		try{
			if(this._needToUpdateMarkers())
			{
				this._updatingMarkers = true;
				this._updateMarkers()
				.catch((err)=>{
					this._updatingMarkers = false;
					console.error(err);
				});
			}
			else{
				this._updatingMarkers = false;
			}
		}
		catch(err){
			console.error(err);
			this._updatingMarkers = false;
		}
	}
	_needToUpdateMarkers(){
		let latLng = this.latLng;
		if(isNullOrUndefined(latLng))
			return false;
		const distanceTravelledUpdateMarkersAt = this._distanceTravelledUpdateMarkersAt;
		if(isNullOrUndefined(distanceTravelledUpdateMarkersAt))
			return true;
		const lastLatLng = this._lastUpdatedMarkersAtLatLng;
		if(isNullOrUndefined(lastLatLng))
			return true;
		if(this.zoom!==this._lastUpdatedMarkersAtZoom)
			return true;
		if((lastLatLng.lat===latLng.lat)&&(lastLatLng.lng===latLng.lng)){
			return false;
		}
		const distanceTraveledOnRadius = LocationMathsHelper.getDistanceBetweenLatLngsMeters(
				lastLatLng.lat, lastLatLng.lng, latLng.lat, latLng.lng);
		if(distanceTravelledUpdateMarkersAt>distanceTraveledOnRadius){
			return false;
		}
		return true;
	}
	_updateMarkers(){
		const latLng = this.latLng;
		const zoom = this.zoom;
		this._distanceTravelledUpdateMarkersAt = null;
		this._lastUpdatedMarkersAtLatLng=null;
		return this._loadMarkers({
			visibleWidthHeightMeters:this.visibleWidthHeightMeters,
			bounds:this.bounds,
			latLng, 
			zoom})
		.then(this._handleNewMarkers).then(()=>{
			this._lastUpdatedMarkersAtLatLng=latLng;
			this._lastUpdatedMarkersAtZoom = zoom;
			this._updatingMarkers = false;
			this.updateMarkersIfNeedTo();
		});
	}
	_handleNewMarkers({markers, distanceTravelledUpdateMarkersAt}){
		this._distanceTravelledUpdateMarkersAt = distanceTravelledUpdateMarkersAt;
		const unseenMarkers = new Set(Array.from(this._mapMarkerUniqueIdToCurrentMarker.keys()));
		markers?.forEach((newMarker)=>this.addMarker(newMarker, unseenMarkers));
		unseenMarkers.forEach(uniqueId=>{
			const marker = this._mapMarkerUniqueIdToCurrentMarker.get(uniqueId);
			if(!isNullOrUndefined(marker)){
				marker.dispatchRemove();
			}
			else
			{
				console.error(new Error('Something went wrong'));
			}
		});
	}
	_dispatchMarkerAdded(marker){
		this.dispatchEvent({type:'markerAdded', marker});
	}
	dispose(){
		const markers = Array.from(this._mapMarkerUniqueIdToCurrentMarker.values());
		markers.forEach(marker=>marker.dispatchRemove());
		this.bindingsHandler.dispose();
	}
}