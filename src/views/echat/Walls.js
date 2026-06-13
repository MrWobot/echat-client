import i from '../../ui_core/i';
import a from '../../ui_core/a';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import Wall from './Wall';
import './Walls.scss';
export default function Walls({model}){
	const self = this;
	const disposes =[];
	const entriesElement = E.div('entries');
	const element = a((self.element = E.div('walls')), a(E.div('entries-wrapper'), entriesElement));
	/*self.menuHeaderElements = _menuToggleButtons({
		disposes, img:i('Users'), imgActive:i('UsersHover'), classNameSuffix:'room-users', me:this, model});*/
	disposes.push(model.addEventListener('addWall', ({wall})=>{
		const view = new Wall({model:wall});
		entriesElement.appendChild(view.element);
	}));
	PropertyBindingFactory.standard(self, model, 'wall', (value)=>{
		value = value?true:false;
		_addElseRemoveClass(value, 'has-loaded-wall', element);
		_addElseRemoveClass(!value, 'has-no-loaded-wall', element);
	});
	self.dispose = ()=>{
		disposes.forEach(d=>d());
		self.myBindings?.dispose();
	};
}