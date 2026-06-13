import E from '../../ui_core/E';
import ReactionsGroup from './ReactionsGroup';
import './Reactions.css';
export default function Reactions({model}){
	const self = this;
	const element = (self.element = E.div('reactions'));
	const disposes = [
		model.addEventListener('addGroup', ({model})=>{
			const group = new ReactionsGroup({model});
			element.appendChild(group.element);
		})
	];
	self.dispose =()=>disposes.forEach(d=>d());
	model.reactionsGroups?.forEach(r=>{
		const group = new ReactionsGroup({model:r});
		element.appendChild(group.element);
	});
}