import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import MultimediaTokenHelper from '../../multimedia/MultimediaTokenHelper';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MultimediaSubType from '../../enums/MultimediaSubType';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import E from '../../ui_core/E';
import _createAvatar from '../../components/_createAvatar';
import './UserSnapshot.scss';
export default class UserSnapshot{
	constructor({model, bindSelected, hasOnlineStatus}){
		this._model = model;
		this.dispose = this.dispose.bind(this);
		const disposes = (this._disposes = []);
		this._handleLoaded = this._handleLoaded.bind(this);
		this._clicked = this._clicked.bind(this);
		this._element = E.div('user');
		this._inner = E.div('inner');
		this._avatarElement = _createAvatar(model, disposes);
		this._rightElement = E.div('right');
		this._inner.appendChild(this._avatarElement);
		this._inner.appendChild(this._rightElement);
		this._element.appendChild(this._inner);
		if(model.loaded){
			this._handleLoaded();
		}
		else{
			this._model.whenLoaded();
		}
		model.addEventListener('loaded', this._handleLoaded);
		this._element.addEventListener('click', this._clicked);
		if(bindSelected){
			PropertyBindingFactory.standard(this, model, 'selected', this._selectedChanged.bind(this));
		}
		if(hasOnlineStatus){
			this._onlineStatusElement = E.div('online-status');
			this._inner.appendChild(this._onlineStatusElement);
			PropertyBindingFactory.standard(this, model, 'onlineStatus', (value)=>{
				if(this._currentOnlineStatus===value)return;
				if(this._currentOnlineStatus)
					this._element.classList.remove(this._currentOnlineStatus);
				this._currentOnlineStatus = value;
				if(value)
					this._element.classList.add(value);
				
			});
		}
	}
	get userId(){
		return this._model.userId;
	}
	_handleLoaded(){
		const model = this._model;
		const { username}=model;
		this._rightElement.textContent = username;
	}
	_clicked(){
		const rect = getAbsoluteRectangle(this._element); 
		const position = [rect.l, rect.t+rect.h];
		this._model.clicked({position});
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this._model.removeEventListener('loaded', this._handleLoaded);
	}
	_selectedChanged(value){
		_addElseRemoveClass(value, 'selected', this._element);
	}
}