import './LiveMapNUsersMarker.css';
import MarkerType from '../../enums/MarkerType';
import LiveMapMarker from './LiveMapMarker';
export default class LiveMapNUsersMarker extends LiveMapMarker{
	constructor({remove, model, mouseDown, getStyle, getHoverStyle}){
		super({remove, model, type:MarkerType.NUsers,
			getStyle, getHoverStyle, mouseDown});
		this._changed = this._changed.bind(this);
	}
	_changed(params){
		console.log(params);
	}
}