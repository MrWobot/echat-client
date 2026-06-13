import _createImageHoverNotificationToggleButton from '../../components/_createImageHoverNotificationToggleButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
export default function _menuToggleButton(params){
	let {className, me, model, propertyNameToggled} = params; 
	if(!className) throw new Error('className');
	if(!Array.isArray(className)){
		className = [className];
	}
	className = className.concat(['menu-button', 'injected', 'image-hover-button', 'notification-toggle-button']);
	params.className = className;
	const button = _createImageHoverNotificationToggleButton(params);
	PropertyBindingFactory.standard(me, model, 
	propertyNameToggled, (t)=>{
		_addElseRemoveClass(t, 'menu-expanded', me.element);
	});
	return button;
}