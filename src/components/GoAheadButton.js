import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import './GoAheadButton.css';
export default class GoAheadButton extends IconNotificationButton{
    constructor({model, disposes, methodNameClick, propertyNameText, propertyNameEnabled}) {
		super({model, disposes, icon:i('Tick'),
			methodNameClick, 
		text:propertyNameText?'Go Ahead':null, cssClass:'go-ahead-button', hasArrowGoTo:false});
		if(propertyNameText){
			const propertyBindingText = PropertyBindingFactory.standard(this, model, propertyNameText, (text)=>{
				this.text = text;
			});
			disposes.push(propertyBindingText.dispose);
		}
		if(propertyNameEnabled){
			const propertyBindingEnabled = PropertyBindingFactory.standard(this, model, propertyNameEnabled, (enabled)=>{
				this.element.disabled = enabled?false:true;
				if(enabled){
					this.element.classList.add('enabled');
					this.element.classList.remove('disabled');
				}
				else{
					this.element.classList.remove('enabled');
					this.element.classList.add('disabled');
				}
			});
			disposes.push(propertyBindingEnabled.dispose);
		}
		
	}
}