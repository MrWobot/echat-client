import './LiveMapUserMarker.css';
import MarkerType from '../../enums/MarkerType';
import LiveMapMarker from './LiveMapMarker';
export default class LiveMapUserMarker extends LiveMapMarker{
	constructor({remove, model, mouseDown, getStyle, getHoverStyle}){
		super({remove, model, type:MarkerType.User,
			getStyle, getHoverStyle, mouseDown});
		this._changed = this._changed.bind(this);
		model.addEventListener('picture', this._updateStyle);
	}
	_changed(params){
		
	}
}