import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import './LiveMapMarker.css';
import {fromLonLat, toLonLat, transformExtent} from 'ol/proj';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point.js';
export default class LiveMapMarker{
	constructor({remove, model, type, mouseDown, getStyle, getHoverStyle}){
		this._model = model;
		this._type = type;
		this._getHoverStyle = getHoverStyle;
		this._getStyle = getStyle;
		this._mouseDown = mouseDown;
		const disposes = (this._disposes = []);
		const {lat, lng}=model.latLng;
		this._feature = new Feature({
			type: model.type,
			geometry: new Point(fromLonLat([lng, lat])),
		});
		this._feature._liveMapMarker = this;
		disposes.push(model.addEventListener('remove', ()=>{
			this._disposes.forEach(d=>d());
			remove(this);
		}));
		disposes.push(model.addEventListener('changed', (params)=>{
			const {latLng}=params;
			if(latLng){
				const {lat, lng} = latLng;
				this._feature.setGeometry(new Point(fromLonLat([lng, lat])));
			}
			if(this._changed)
				this._changed(params);
		}));
		this._mouseEnter = this._mouseEnter.bind(this);
		this._mouseLeave = this._mouseLeave.bind(this);
		this._updateStyle = this._updateStyle.bind(this);
		this._updateStyle();
	}
	get feature(){
		return this._feature;
	}
	get hovering(){
		return this._model.hovering;
	}
	get type(){
		return this._type;
	}
	get model(){
		return this._model;
	}
	_mouseEnter(e){
		const model = this._model;
		model.latestEvent= e;
		model.hovering = true;
		this._updateStyle();
	}
	_mouseLeave(){
		this._model.hovering = false;
		this._updateStyle();
	}
	_updateStyle(){
		this._feature.setStyle(this._getStyle(this._model));
	}
}