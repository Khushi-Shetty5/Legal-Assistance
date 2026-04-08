import React from "react";
import { Shield, Search, FileText, DollarSign, Scale, Mail, TrendingUp, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface StudioViewProps {
  onAction: (action: string) => void;
}

export function StudioView({ onAction }: StudioViewProps) {
  const features = [
    {
      icon: Shield,
      title: 'Risk Summary',
      description: 'Comprehensive risk assessment across all clauses',
      color: 'red',
    },
    {
      icon: Search,
      title: 'Clause Finder',
      description: 'Search and extract specific clauses and terms',
      color: 'blue',
    },
    {
      icon: Scale,
      title: 'Compare with Standards',
      description: 'Benchmark against industry-standard agreements',
      color: 'purple',
    },
    {
      icon: DollarSign,
      title: 'Hidden Charges',
      description: 'Identify unexpected fees and financial obligations',
      color: 'amber',
    },
    {
      icon: TrendingUp,
      title: 'Financial Impact',
      description: 'Calculate total cost and liability exposure',
      color: 'green',
    },
    {
      icon: FileText,
      title: 'Summarize',
      description: 'Generate executive summaries in plain language',
      color: 'slate',
    },
    {
      icon: Mail,
      title: 'Draft Email',
      description: 'Create professional correspondence about terms',
      color: 'teal',
    },
    {
      icon: AlertCircle,
      title: 'Key Concerns',
      description: 'Highlight critical issues requiring attention',
      color: 'orange',
    },
  ];

  const colorClasses = {
    red: 'bg-red-100 text-red-700 border-red-200',
    blue: 'bg-blue-100 text-blue-700 border-blue-200',
    purple: 'bg-purple-100 text-purple-700 border-purple-200',
    amber: 'bg-amber-100 text-amber-700 border-amber-200',
    green: 'bg-green-100 text-green-700 border-green-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    teal: 'bg-teal-100 text-teal-700 border-teal-200',
    orange: 'bg-orange-100 text-orange-700 border-orange-200',
  };

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Analysis Studio</h2>
          <p className="text-sm text-slate-500">Choose an analysis tool to deep dive into your documents</p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feature, index) => (
            <motion.button
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.03, y: -4 }}
              onClick={() => onAction(feature.title)}
              className="p-6 bg-white border border-slate-200 rounded-xl hover:shadow-xl transition-all text-left"
            >
              <div className={`w-12 h-12 rounded-lg border flex items-center justify-center mb-4 ${colorClasses[feature.color as keyof typeof colorClasses]}`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-600">{feature.description}</p>
            </motion.button>
          ))}
        </div>

        {/* Info banner */}
        <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-xl">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Select a document first</h4>
              <p className="text-sm text-blue-700">
                Go to Sources and select a document to enable analysis tools. You can also compare multiple documents side-by-side.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
