import _menuToggleButton from '../../views/echat/_menuToggleButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import LiveMap from '../location/LiveMap';
import LiveMapMenu from '../location/LiveMapMenu';
import MarkerType from '../../enums/MarkerType';
import LiveMapUserMarker from '../location/LiveMapUserMarker';
import LiveMapNUsersMarker from '../location/LiveMapNUsersMarker';
import MultimediaTokenHelper from '../../multimedia/MultimediaTokenHelper';
import MultimediaSubType from '../../enums/MultimediaSubType';
import {
  Circle as CircleStyle,
  Fill,
  Icon,
  Stroke,
  Style,
  Text,
} from 'ol/style.js';
import './Nearby.scss';



export default class Nearby{
	constructor({model}){
		this._model = model;
		const disposes =[];
		this._disposes = disposes;
		this.dispose = this.dispose.bind(this);
		this._buildFeatureStyles = this._buildFeatureStyles.bind(this);
		this._getMarkerStyle = this._getMarkerStyle.bind(this);
		this._element = E.div('nearby');
		const mapModelTypeToView = new Map();
		mapModelTypeToView.set(MarkerType.User, LiveMapUserMarker);
		mapModelTypeToView.set(MarkerType.NUsers, LiveMapNUsersMarker);
		this._featureStyles = {};
		this._buildFeatureStyles();
		this._liveMap = new LiveMap({model:model.liveMap, 
			mapModelTypeToView, getMarkerStyle:this._getMarkerStyle});
		this._liveMapMenu = new LiveMapMenu({model});
		const menuElement = this._liveMapMenu.element;
		menuElement.classList.add('specific-menu');
		menuElement.classList.add('full-height');
	console.log('DOINGSS');
		this._menuHeaderElements = [
			_menuToggleButton({
				disposes, 
				img:i('Users'), 
				imgActive:i('UsersHover'), 
				className:'button-nearby', 
				me:this, 
				model, 
				propertyNameToggled:'menuExpanded'
			})
		];
		this._element.appendChild(menuElement);
		this._element.appendChild(this._liveMap.element);
	}
	get element(){
		return this._element;
	}
	get menuHeaderElements(){
		return this._menuHeaderElements;
	}
	_getMarkerStyle(marker/*model*/){
		let {type, mainPicture}= marker;
		if(type===MarkerType.User){
			if(mainPicture){
				return (marker.hovering
					?this._featureStyleUserWithImageHover
					:this._featureStyleUserWithImage
					)(MultimediaTokenHelper.getUrl(mainPicture, MultimediaSubType.MicroRoundedThumbnail));
			}
		}
		if(marker.hovering)
			type+='Hover';
		const style =  this._featureStyles[type];
		if(typeof(style)==='function'){
			return style(marker);
		}
		return style;
	}
	_buildFeatureStyles(){
		const userMarkerSrc = i('UserMarker').src,
		userMarkerHoverSrc = i('UserMarkerHover').src,
		nUsersMarkerSrc = i('NUsersMarker').src,
		nUsersMarkerHoverSrc = i('NUsersMarkerHover').src;
		
		this._featureStyleUserWithoutImage = new Style({
			image: new Icon({
				anchor: [0.5, 1],
				src: userMarkerSrc,
				height:50,
				width:50,
			})
		});
		this._featureStyleUserWithoutImageHover = new Style({
			image: new Icon({
				anchor: [0.5, 1],
				src: userMarkerHoverSrc,
				height:50,
				width:50,
			})
		});
		this._featureStyleUserWithImage = (src)=>{
			return [
				this._featureStyleUserWithoutImage,
				new Style({
					image: new Icon({
						anchor: [0.5, 1.4],
						src,
						height:32,
						width:32,
					})
				}),
			];
		}
		this._featureStyleUserWithImageHover = (src)=>{
			return [
				this._featureStyleUserWithoutImageHover,
				new Style({
					image: new Icon({
						anchor: [0.5, 1.4],
						src,
						height:32,
						width:32,
					})
				}),
			];
		}
		this._featureStyles[MarkerType.User]=this._featureStyleUserWithoutImage;
		this._featureStyles[MarkerType.User+'Hover'] = this._featureStyleUserWithImageHover;
		this._featureStyles[MarkerType.NUsers] = (model)=>
			new Style({
				image: new Icon({
					anchor: [0.5, 0.5],
					src: nUsersMarkerSrc,
					height:26,
					width:26,
				}),
				text: new Text({
					offsetY:1,
					text: model.nEntriesString,
					scale: 1.6,
					fill: new Fill({
					color: '#000000'
					})
				})
			});
		this._featureStyles[MarkerType.NUsers+'Hover'] = (model)=>
			new Style({
				image: new Icon({
					anchor: [0.5, 0.5],
					src: nUsersMarkerHoverSrc,
					height:26,
					width:26,
				}),
				text: new Text({
					offsetY:1,
					text: model.nEntriesString,
					scale: 1.6,
					  fill: new Fill({
						color: '#000000'
					  }),
					stroke: new Stroke({
						color: '#FFFF99',
						width: 3.5
					})
				})
			});
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this._liveMap.dispose();
		this._liveMapMenu.dispose();
		this.myBindings?.dispose();
	}
}