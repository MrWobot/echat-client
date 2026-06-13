import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import {fromLonLat, toLonLat, transformExtent} from 'ol/proj';
import {Tile, Vector as VectorLayer} from 'ol/layer';
import VectorSource from 'ol/source/Vector.js';
import Feature from 'ol/Feature';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import LocationPicker from '../../tippler_ui/LocationPicker';
import Button from '../../tippler_ui/Button';
import GoogleMaps from '../../google/GoogleMaps';
import LocationMathsHelper from '../../maths/LocationMathsHelper';
import MapBase from '../../tippler_ui/MapBase';
import './LiveMap.css';



export default class LiveMap extends MapBase{
	constructor({model, mapModelTypeToView, getMarkerStyle}){
		super({model, propertyNameLatLng:'latLng', propertyNameBusy:'busy',
			propertyNameTextSearchExpanded:'textSearchExpanded',
			propertyNameFormattedAddress:'formattedAddress', 
			propertyNameAddressComponents:'addressComponents',
			propertyNameLayerStyle:'layerStyle'});
		this._mapModelTypeToView= mapModelTypeToView;
		this._model = model;
		this._getMarkerStyle = getMarkerStyle;
		this.dispose = this.dispose.bind(this);
		this._zoomChanged = this._zoomChanged.bind(this);
		this._zoomed = this._zoomed.bind(this);
		this._handleMarkerAdded = this._handleMarkerAdded.bind(this);
		this._updateDiagonalDistanceVisibleMeters = this._updateDiagonalDistanceVisibleMeters.bind(this);
		this._movedMap = this._movedMap.bind(this);
		this._handleMarkerMouseDown = this._handleMarkerMouseDown.bind(this);
		this._removeMarker = this._removeMarker.bind(this);
		this._updateZoomOnModel = this._updateZoomOnModel.bind(this);
		this._markersVectorSource = new VectorSource({
			features: [],
		});
		this._markersVector =  new VectorLayer({
			source: this._markersVectorSource,
			style: this._getmarkerStyle
		});
		this._map.addLayer(this._markersVector);
        this._map.on('movestart', ()=>this._dragStarted());
        this._map.on('moveend', ()=>this._movedMap());
        this._map.getView().on('change:resolution', ()=>this._zoomed());
		this._map.once('postrender', ()=>{
			const zoom = this._propertyBindingZoom.get();
			if(!isNullOrUndefined(zoom)){
				this._setMapZoom(zoom);
			}
			const latLng = this._propertyBindingLatLng.get();
			if(!isNullOrUndefined(latLng)){
				this._loopBreakMovingMapByLatLngChanged.trigger();
				this._setMapCenter(latLng);
			}
			setTimeout(()=>{
				this._updateDiagonalDistanceVisibleMeters();
				this._model.finishedLoading();
			}, 0);
		});
		const self = this;
		this._map.on("click", function(e) {
			self._map.forEachFeatureAtPixel(e.pixel, function (feature, layer) {
				const marker = feature._liveMapMarker;
				if(!marker)return;
				marker._mouseDown(marker.model);
			})
		});
		this._map.on("pointermove", function(e) {
			let selected = false;
			self._map.forEachFeatureAtPixel(e.pixel, function (feature, layer) {
				if(selected)return;
				const marker = feature._liveMapMarker;
				if(!marker)return;
				selected = true;
				if(self._currentMarkerHovering){
					if(self._currentMarkerHovering===marker)return;
					self._currentMarkerHovering._mouseLeave();
				}
				self._currentMarkerHovering = marker;
				marker._mouseEnter(e);
			});
			if((!selected)&&self._currentMarkerHovering){
				self._currentMarkerHovering._mouseLeave();
				self._currentMarkerHovering= null;
			}
				
		});
		this._map.on("mouseenter", function(e) {
			self._map.forEachFeatureAtPixel(e.pixel, function (feature, layer) {
				const marker = feature._liveMapMarker;
				if(!marker)return;
				marker._mouseLeave();
			})
		});
		this._element.classList.add('live-map');
		model.addEventListener('markerAdded', this._handleMarkerAdded);
		this._propertyBindingZoom = PropertyBindingFactory.standard(this, model, 'zoom', 
			this._zoomChanged, true);
	}
	_dragStarted(){
		
	}
	_movedMap(e){
		if(this._didZoom){
			this._didZoom = false;
			this._updateZoomOnModel();
		}
		if(this._loopBreakMovingMapByLatLngChanged.triggerd)return;
		const latLng =  this._getMapCenter();
		this._model.latLng = latLng;
	}
	_zoomed(){
		this._didZoom = true;
	}
	_updateZoomOnModel(){
		this._model.zoom = this._getMapZoom();
	}
	_zoomChanged(value){
		if(this._map)
			this._setMapZoom(this._propertyBindingZoom.get());
		this._updateDiagonalDistanceVisibleMeters();
	}
	_updateDiagonalDistanceVisibleMeters(){
		const map = this._map;
		const mapSize =map.getSize();
		const boundsMeters = 
			map.getView().calculateExtent(mapSize);
		const visibleWidthHeightMeters = [boundsMeters[2]-boundsMeters[0], boundsMeters[3]- boundsMeters[1]];
		const bounds = 
			transformExtent(boundsMeters,
			'EPSG:3857',
			'EPSG:4326'
		);
		this._model.bounds = bounds;
		if(isNullOrUndefined(bounds)){
			return;
		}//todo no need to use lat lng here. 
		this._model.visibleWidthHeightMeters = visibleWidthHeightMeters;
	}
	_handleMarkerAdded({marker}){
		const View = this._mapModelTypeToView.get(marker.type);
		if(isNullOrUndefined(View)){
			throw new Error(`No view for marker with type ${marker.type}`);
		}
		if(isNullOrUndefined(this._map)){
			throw new Error('map not initialized');
		}
		const view = new View({
			remove:this._removeMarker,
			model:marker,
			mouseDown:this._handleMarkerMouseDown,
			getStyle:this._getMarkerStyle
		});
		this._markersVectorSource.addFeature(view.feature);
	}
	_removeMarker(view){
		this._markersVectorSource.removeFeature(view.feature);
	}
	_handleMarkerMouseDown(marker){
		this._model.activeMarker = marker;
	}
	dispose(){
		this._model.removeEventListener('markerAdded', this._handleMarkerAdded);
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
}