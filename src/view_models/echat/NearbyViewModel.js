import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Constants from '../../constants/Generated';
import Storage from '../../core/Storage';
import MarkerType from '../../enums/MarkerType';
import LiveMapViewModel from '../location/LiveMapViewModel';
import LiveMapUserMarkerViewModel from '../location/LiveMapUserMarkerViewModel';
import LiveMapNUsersMarkerViewModel from '../location/LiveMapNUsersMarkerViewModel';
import BingAutocomplete from '../../bing/BingAutocomplete';
import QuadrantsHelper from '../../quadrants/QuadrantsHelper';
import BingKeys from '../../bing/BingKeys';
import LocationMathsHelper from '../../maths/LocationMathsHelper';
const MARKERS_RADIUS_MULTIPLE_OF_VISIBLE_RADIUS=3;
const MAX_DISTANCE_TRAVELED_ON_RADIUS_BEFORE_UPDATE_MARKERS_PROPORTION=0.666;
export default class NearbyViewModel{
	constructor({api, getAbstractLocation}){
		this._api = api;
		eventEnable(this);
		this._getAbstractLocation = getAbstractLocation;
		this._loadMarkers = this._loadMarkers.bind(this);
		this._getRawMarkerUniqueId = this._getRawMarkerUniqueId.bind(this);
		this._createMarker = this._createMarker.bind(this);
		this._setContextInfo = this._setContextInfo.bind(this);
		this.load = this.load.bind(this);
		this._liveMap = new LiveMapViewModel({
			loadMarkers:this._loadMarkers, 
			getRawMarkerUniqueId:this._getRawMarkerUniqueId, 
			createMarker:this._createMarker, 
			dynamicLoadMarkers:true,
			autocomplete:new BingAutocomplete({key:BingKeys.key}),
			key:BingKeys.key
		});
		exposeBinding(this, 'menuExpanded', ()=>this.menuExpanded, (value)=>this.menuExpanded = value);
		exposeBinding(this, 'contextInfo', ()=>this.contextInfo);
	}
	get contextInfo(){
		return this._contextInfo;
	}
	_setContextInfo(value){
		if(this._contextInfo===value)return;
		this._contextInfo = value;
		this.bindingsHandler.changed('contextInfo', value);
	}
	get menuExpanded(){
		return this._menuExpanded;
	}
	set menuExpanded(value){
		console.log('SET MENU EXPANDED');
		console.log(value);
		if(this._menuExpanded===value)return;
		this._menuExpanded = value;
		this.bindingsHandler.changed('menuExpanded', value);
	}
	get liveMap(){
		return this._liveMap;
	}
	_createMarker(raw){
		switch(raw.type){
			case MarkerType.User:
				return new LiveMapUserMarkerViewModel(raw);
			case MarkerType.NUsers:
				return new LiveMapNUsersMarkerViewModel(raw);
			default:
				throw new Error(`Not implemented for marker type ${raw.type}`);
		}
	}
	_getRawMarkerUniqueId(marker){
		switch(marker.type){
			case MarkerType.User:
				return 'u'+marker.id;
			case MarkerType.NUsers:
				return 'n'+marker.quadrant;
			default:
				throw new Error(`Not implemented for marker type ${marker.type}`);
		}
	}
	load(){
		if(!isNullOrUndefined(this._liveMap.latLng)){
			this._liveMap.updateMarkersIfNeedTo();
			return;
		}
		this._getAbstractLocation()
		.then((abstractLocation)=>{
			if(!isNullOrUndefined(abstractLocation))
			{
				this._liveMap.load({abstractLocation});
				return;
			}
			this._liveMap.updateMarkersIfNeedTo();
		});
	}
	_loadMarkers({latLng, visibleWidthHeightMeters, bounds, zoom}){
		if(zoom>13){		
			const longestDistanceVisibleAccrossScreen = Math.sqrt(Math.pow(visibleWidthHeightMeters[0], 2), Math.pow(visibleWidthHeightMeters[1], 2));
			const radiusMGetMarkersFor = longestDistanceVisibleAccrossScreen*3;
			return this._api.userQuadTreeGet({latLng, radiusKm:radiusMGetMarkersFor/1000})
			.then(({quadrants, success})=>{
				if(!success) throw new Error('Server side error');
				quadrants?.forEach(q=>q.type= MarkerType.User);
				return {
					markers:quadrants, 
					distanceTravelledUpdateMarkersAt:longestDistanceVisibleAccrossScreen};
			});
		}
		const visibleLatRange = bounds[3] - bounds[1];
		const visibleLngRange = bounds[2]- bounds [0];
		const latRange = visibleLatRange*2;
		const lngRange = visibleLngRange*2;
		const {mapQuadrantToLatLng, level} = QuadrantsHelper.getQuadrantsForRegions({
				centerLat:latLng.lat, 
				centerLng: latLng.lng,
				latRange,
				lngRange,		
				nQuadrantsEachDirection:4
		});
		return this._api.userQuadTreeGetNEntries({quadrants:Array.from(mapQuadrantToLatLng.keys()), level, withLatLng:true})
		.then(({quadrantNEntriess, success})=>{
			if(!success) throw new Error('Server side error');
			const xDistance = LocationMathsHelper.getDistanceBetweenLatLngsMeters(bounds[1], bounds[0], bounds[1], bounds[2]);
			const yDistance = LocationMathsHelper.getDistanceBetweenLatLngsMeters(bounds[1], bounds[0], bounds[3], bounds[0]);
			const shortestDistance = (xDistance>yDistance?yDistance:xDistance)*0.6;
			const markers = quadrantNEntriess?.map(q=>{
				const {quadrant, nEntries} = q;
				const {lat, lng, latFrom, latTo, lngFrom, lngTo} = mapQuadrantToLatLng.get(quadrant);
				if(q.lat>latFrom||q.lat<latTo){
					q.lat = lat;
				}
				if(q.lng<lngFrom||q.lng>lngTo){
					q.lng = lng;
				}
				return {type: MarkerType.NUsers, nEntries, 
					lat:q.lat, lng:q.lng, quadrant};
			});
			return {markers,
				distanceTravelledUpdateMarkersAt:shortestDistance
			/*updates for twice the maximum distance accross screen w or h but should do next update at half that so always load as come into view exactly on longest d*/};
		});
	}
}