import i from '../ui_core/i';
import E from '../ui_core/E';
import _dynamicIcon from '../ui_core/_dynamicIcon';
import isNullOrUndefined from '../core/isNullOrUndefined';
import './OnlineIndicator.css';
export default class OnlineIndicator{
	constructor(){
		const disposes = [];
		this._disposes = disposes;
		this._element = E.div('online-indicator');
		if(!isNullOrUndefined(window.navigator.onLine))
			this._element.classList.add('browser-supports');
		else
			return;
		this._onlineImg = _dynamicIcon('online-icon', 'Online', disposes);
		this._offlineImg = _dynamicIcon('offline-icon', 'Offline', disposes);
		this._element.appendChild(this._onlineImg);
		this._element.appendChild(this._offlineImg);
		this._wentOnline = this._wentOnline.bind(this);
		this._wentOffline = this._wentOffline.bind(this);
		window.addEventListener('online', this._wentOnline);
		window.addEventListener('offline', this._wentOffline);
		if(window.navigator.onLine)
			this._wentOnline();
	}
	get element(){
		return this._element;
	}
	_wentOnline(){
		this._element.classList.add('online');
	}
	_wentOffline(){
		this._element.classList.remove('online');
	}
}