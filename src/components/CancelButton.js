import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './CancelButton.css';
export default class CancelButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick}) {
		super({model, disposes, icon:i('Cross'),
			methodNameClick, 
		text:showText?'Cancel':null, cssClass:'cancel-button', hasArrowGoTo:false});
	}
}