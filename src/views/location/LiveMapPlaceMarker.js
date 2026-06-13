import MarkerType from '../../enums/MarkerType';
import LiveMapMarker from './LiveMapMarker';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import './LiveMapPlaceMarker.css';
let id = 1;
export default class LiveMapPlaceMarker extends LiveMapMarker{
	constructor({remove, model, mouseDown, getStyle, getHoverStyle}){
		super({remove, model, type:MarkerType.Place,
			getStyle, getHoverStyle, mouseDown});
		this._placeTypeChanged = this._placeTypeChanged.bind(this);
		PropertyBindingFactory.standard(this, model, 'placeType', this._placeTypeChanged);
		this._disposes.push(this.myBindings.dispose);
	}
	get placeType(){
		return this._model.placeType;
	}
	_placeTypeChanged(){
		this._feature.setStyle(
			(this._hovering?this._getHoverStyle:this._getStyle)(this._model)
		);
	}
}