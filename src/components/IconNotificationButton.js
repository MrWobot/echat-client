import i from '../ui_core/i';
import isNullOrUndefined from '../core/isNullOrUndefined';
import _createImageButton from '../ui_core/_createImageButton';
import DynamicIcon from '../ui_core/DynamicIcon';
import E from '../ui_core/E';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './IconNotificationButton.css';
export default class IconNotificationButton{
    constructor({model, disposes, icon, iconHover, methodNameClick, propertyNameNNotifications, text, cssClass, hasArrowGoTo}) {
		
		this._element = E.button('icon-notification-button');
		const callback = model[methodNameClick];
		if(callback){
			this._element.addEventListener('click', callback);
			disposes.push(()=>{
				this._element.removeEventListener('click', callback);
			});
		}
		this._iconElement = E.div('icon');
		this._element.appendChild(this._iconElement);
		this._iconImgElement = E.img();
		if(icon instanceof(DynamicIcon)){
			const handleChanged = ({src})=>this._iconImgElement.src = src;
			this._iconImgElement.src = icon.src;
			icon.addEventListener('changed', handleChanged);
			disposes.push(()=>icon.removeEventListener('changed', handleChanged));
		}
		else{
			this._iconImgElement.src = icon;
		}
		this._iconElement.appendChild(this._iconImgElement);
		if(cssClass)
			this._element.classList.add(cssClass);
		if(text){
			this._element.classList.add('has-text');
			this._textElement = E.div('text');
			this._textElement.innerHTML = text;
			this._element.appendChild(this._textElement);
		}
		else{
			this._element.classList.add('has-no-text');
		}
		if(propertyNameNNotifications){
			this._nNotificationsChanged = this._nNotificationsChanged.bind(this);
			this._notificationElement = E.div('notifications');
			if(text){
				this._notificationWrapperElement = E.div('notifications-wrapper');
				this._notificationWrapperElement.appendChild(this._notificationElement);
				this._element.appendChild(this._notificationWrapperElement);
			}
			else
				this._element.appendChild(this._notificationElement);
		}
		if(hasArrowGoTo){
			this._element.classList.add('has-arrow-go-to');
			this._arrowGotoElement = E.img();
			this._arrowGotoElement.src = i('RightArrow');
			this._arrowGoToWrapperElement = E.div('arrow-go-to');
			this._element.appendChild(this._arrowGoToWrapperElement);
			this._arrowGoToWrapperElement.appendChild(this._arrowGotoElement);
		}
		if(propertyNameNNotifications){
			this._propertyBindingNNotifications = PropertyBindingFactory.standard(
				this, model, propertyNameNNotifications, this._nNotificationsChanged);
		}
		disposes.push(()=>this.myBindings?.dispose());
	}
	get element(){
		return this._element;
	}
	set text(value){
		this._textElement.innerHTML = value;
	}
	_nNotificationsChanged(value){
		if(isNullOrUndefined(value)||value===0){
			this._element.classList.remove('has-notifications');
			this._notificationElement.innerHTML = '';
			return;
		}
		this._element.classList.add('has-notifications');
		if(value>9)value='!';
		else value = String(value);
		this._notificationElement.innerHTML = value;
	}
}